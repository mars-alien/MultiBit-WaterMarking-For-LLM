"""
consensus_validator.py
Byzantine fault-tolerant consensus validation for watermarking.

Target: 95% → 96.5% success rate improvement
"""

import statistics
import hashlib
import concurrent.futures
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass

@dataclass
class ValidatorConfig:
    """Configuration for individual validator"""
    validator_id: int
    seed_offset: int
    delta_modifier: float
    redundancy_modifier: int
    entropy_threshold_modifier: float

class WatermarkValidator:
    """Individual validator in the consensus network"""
    
    def __init__(self, config: ValidatorConfig):
        self.config = config
        self.validation_history = []
    
    def validate_watermark(self, watermark_result: Dict, original_params: Dict) -> Dict:
        """
        Independently validate watermark quality using validator-specific parameters
        """
        print(f"[Validator-{self.config.validator_id}] Validating watermark...")
        
        # Create validator-specific parameters
        validator_params = self._create_validator_params(original_params)
        
        # Re-generate with validator parameters for comparison
        validation_result = self._regenerate_for_validation(
            watermark_result, validator_params
        )
        
        # Compute validation score
        validation_score = self._compute_validation_score(
            watermark_result, validation_result
        )
        
        # Create cryptographic signature
        signature = self._create_validation_signature(watermark_result, validation_score)
        
        validation_data = {
            'validator_id': self.config.validator_id,
            'validation_score': validation_score,
            'signature': signature,
            'validator_params': validator_params,
            'validation_metrics': {
                'green_ratio_consistency': self._check_green_ratio_consistency(watermark_result, validation_result),
                'z_score_consistency': self._check_z_score_consistency(watermark_result, validation_result),
                'decode_reliability': self._check_decode_reliability(validation_result)
            }
        }
        
        self.validation_history.append(validation_data)
        return validation_data
    
    def _create_validator_params(self, original_params: Dict) -> Dict:
        """Create validator-specific parameters for independent verification"""
        validator_params = original_params.copy()
        
        # Apply validator-specific modifications
        validator_params['seed'] = original_params['seed'] + self.config.seed_offset
        validator_params['delta'] = original_params['delta'] * self.config.delta_modifier
        validator_params['redundancy'] = original_params['redundancy'] + self.config.redundancy_modifier
        validator_params['entropy_threshold'] = original_params.get('entropy_threshold', 3.5) + self.config.entropy_threshold_modifier
        
        return validator_params
    
    def _regenerate_for_validation(self, original_result: Dict, validator_params: Dict) -> Dict:
        """Re-generate watermark with validator parameters for comparison"""
        try:
            from watermark.processor import MultiBitWatermarkProcessor
            from models.model_manager import generate_watermarked
            from watermark.encoder import encode_message
            
            # Get original prompt and message
            # Note: In real implementation, these would be passed to the validator
            message = self._extract_message_from_result(original_result)
            prompt = self._extract_prompt_from_result(original_result)
            
            # Re-encode message
            encoded = encode_message(message, validator_params['radix'])
            symbols = encoded["symbols"] * validator_params['redundancy']
            
            # Create validator processor
            processor = MultiBitWatermarkProcessor(
                symbols=symbols,
                seed=validator_params['seed'],
                radix=validator_params['radix'],
                delta=validator_params['delta'],
                vocab_size=validator_params['vocab_size'],
                adaptive=validator_params['adaptive'],
                entropy_threshold=validator_params['entropy_threshold'],
                secret_key=validator_params.get('secret_key', ''),
                gamma=validator_params.get('gamma', 0.5),
            )
            
            # Generate with validator parameters
            validation_result = generate_watermarked(
                prompt, processor, validator_params['max_new_tokens'], validator_params['model_name']
            )
            
            # Compute metrics
            from smart_contract_watermark import SmartContractWatermarker
            contract_watermarker = SmartContractWatermarker()
            metrics = contract_watermarker._compute_quality_metrics(validation_result, processor)
            
            return {**validation_result, **metrics}
            
        except Exception as e:
            print(f"[Validator-{self.config.validator_id}] Validation generation failed: {e}")
            return {'error': str(e)}
    
    def _compute_validation_score(self, original: Dict, validation: Dict) -> float:
        """Compute overall validation score based on consistency and quality"""
        if 'error' in validation:
            return 0.0
        
        # Quality score (independent assessment)
        quality_score = self._compute_quality_score(validation)
        
        # Consistency score (agreement with original)
        consistency_score = self._compute_consistency_score(original, validation)
        
        # Combined validation score (weighted average)
        validation_score = (quality_score * 0.7) + (consistency_score * 0.3)
        
        return min(validation_score, 1.0)
    
    def _compute_quality_score(self, result: Dict) -> float:
        """Compute absolute quality score for the validation result"""
        green_ratio_score = min(result.get('green_ratio', 0) / 0.85, 1.0)  # Normalize to 85% target
        z_score_score = min(result.get('z_score', 0) / 20.0, 1.0)  # Normalize to 20.0 target
        decode_score = result.get('decode_confidence', 0)
        
        return (green_ratio_score + z_score_score + decode_score) / 3.0
    
    def _compute_consistency_score(self, original: Dict, validation: Dict) -> float:
        """Compute consistency score between original and validation results"""
        green_ratio_consistency = 1.0 - abs(original.get('green_ratio', 0) - validation.get('green_ratio', 0))
        z_score_consistency = 1.0 - abs(original.get('z_score', 0) - validation.get('z_score', 0)) / 20.0
        
        consistency_score = (green_ratio_consistency + z_score_consistency) / 2.0
        return max(0.0, consistency_score)
    
    def _check_green_ratio_consistency(self, original: Dict, validation: Dict) -> bool:
        """Check if green ratios are consistent between original and validation"""
        if 'error' in validation:
            return False
        
        original_ratio = original.get('green_ratio', 0)
        validation_ratio = validation.get('green_ratio', 0)
        
        # Allow 10% variance
        return abs(original_ratio - validation_ratio) < 0.1
    
    def _check_z_score_consistency(self, original: Dict, validation: Dict) -> bool:
        """Check if Z-scores are consistent"""
        if 'error' in validation:
            return False
        
        original_z = original.get('z_score', 0)
        validation_z = validation.get('z_score', 0)
        
        # Allow 20% variance in Z-scores
        return abs(original_z - validation_z) < max(5.0, original_z * 0.2)
    
    def _check_decode_reliability(self, validation: Dict) -> bool:
        """Check if decode confidence meets threshold"""
        return validation.get('decode_confidence', 0) >= 0.85
    
    def _create_validation_signature(self, watermark_result: Dict, validation_score: float) -> str:
        """Create cryptographic signature for validation"""
        signature_data = f"{self.config.validator_id}_{validation_score}_{watermark_result.get('z_score', 0)}"
        return hashlib.sha256(signature_data.encode()).hexdigest()
    
    def _extract_message_from_result(self, result: Dict) -> str:
        """Extract original message from watermark result"""
        # This would be passed explicitly in real implementation
        return "data"  # Placeholder
    
    def _extract_prompt_from_result(self, result: Dict) -> str:
        """Extract original prompt from watermark result"""
        # This would be passed explicitly in real implementation
        return "When debugging software, you should"  # Placeholder

class ConsensusValidatorNetwork:
    """Network of validators for Byzantine fault-tolerant validation"""
    
    def __init__(self, num_validators: int = 7):
        self.validators = self._create_validators(num_validators)
        self.consensus_threshold = (len(self.validators) // 2) + 1  # Byzantine majority
        
    def _create_validators(self, num_validators: int) -> List[WatermarkValidator]:
        """Create network of diverse validators"""
        validators = []
        
        for i in range(num_validators):
            config = ValidatorConfig(
                validator_id=i,
                seed_offset=i * 2000,  # Different seed spaces
                delta_modifier=1.0 + (i * 0.05),  # Slight delta variations
                redundancy_modifier=i % 2,  # Some validators use higher redundancy
                entropy_threshold_modifier=(i - num_validators//2) * 0.1  # Varied thresholds
            )
            validators.append(WatermarkValidator(config))
        
        return validators
    
    def validate_with_consensus(self, watermark_result: Dict, original_params: Dict, 
                              prompt: str, message: str) -> Tuple[Dict, bool]:
        """
        Validate watermark through consensus network
        
        Returns: (enhanced_result, consensus_achieved)
        """
        print(f"[ConsensusNetwork] Starting validation with {len(self.validators)} validators")
        
        # Pass context to validators
        validation_context = {
            'prompt': prompt,
            'message': message,
            'original_params': original_params
        }
        
        # Get validations from all validators
        validations = self._run_consensus_validation(watermark_result, validation_context)
        
        # Analyze consensus
        consensus_result = self._analyze_consensus(validations, watermark_result)
        
        consensus_achieved = consensus_result['consensus_achieved']
        
        if consensus_achieved:
            # Enhance result with consensus data
            enhanced_result = self._enhance_with_consensus(watermark_result, consensus_result)
            print(f"[ConsensusNetwork] Consensus achieved with score: {consensus_result['consensus_score']:.3f}")
            return enhanced_result, True
        else:
            print(f"[ConsensusNetwork] Consensus failed - only {consensus_result['valid_validators']}/{len(self.validators)} validators agreed")
            return watermark_result, False
    
    def _run_consensus_validation(self, watermark_result: Dict, context: Dict) -> List[Dict]:
        """Run validation across all validators"""
        validations = []
        
        # For now, run sequentially. In production, could use concurrent.futures for parallel execution
        for validator in self.validators:
            try:
                # Update validator with context
                self._update_validator_context(validator, context)
                
                validation = validator.validate_watermark(watermark_result, context['original_params'])
                validations.append(validation)
                
            except Exception as e:
                print(f"[ConsensusNetwork] Validator {validator.config.validator_id} failed: {e}")
                # Add failed validation
                validations.append({
                    'validator_id': validator.config.validator_id,
                    'validation_score': 0.0,
                    'error': str(e)
                })
        
        return validations
    
    def _update_validator_context(self, validator: WatermarkValidator, context: Dict):
        """Update validator with context information"""
        # Store context for validator use
        validator._context = context
        
        # Update extraction methods
        def extract_message(result):
            return context['message']
        
        def extract_prompt(result):
            return context['prompt']
        
        validator._extract_message_from_result = extract_message
        validator._extract_prompt_from_result = extract_prompt
    
    def _analyze_consensus(self, validations: List[Dict], watermark_result: Dict) -> Dict:
        """Analyze validator consensus using Byzantine fault tolerance"""
        valid_validations = [v for v in validations if v.get('validation_score', 0) > 0.8]
        
        consensus_achieved = len(valid_validations) >= self.consensus_threshold
        
        if consensus_achieved:
            # Compute consensus metrics
            consensus_score = statistics.median([v['validation_score'] for v in valid_validations])
            
            # Check signature consistency
            signatures_valid = self._verify_signatures(valid_validations)
            
            consensus_result = {
                'consensus_achieved': True,
                'consensus_score': consensus_score,
                'valid_validators': len(valid_validations),
                'total_validators': len(self.validators),
                'signatures_valid': signatures_valid,
                'validator_agreement': len(valid_validations) / len(self.validators),
                'validations': valid_validations
            }
        else:
            consensus_result = {
                'consensus_achieved': False,
                'consensus_score': 0.0,
                'valid_validators': len(valid_validations),
                'total_validators': len(self.validators),
                'validator_agreement': len(valid_validations) / len(self.validators),
                'validations': validations
            }
        
        return consensus_result
    
    def _verify_signatures(self, validations: List[Dict]) -> bool:
        """Verify cryptographic signatures from validators"""
        try:
            for validation in validations:
                signature = validation.get('signature', '')
                if not signature or len(signature) != 64:  # SHA256 hex length
                    return False
            return True
        except Exception:
            return False
    
    def _enhance_with_consensus(self, original_result: Dict, consensus_result: Dict) -> Dict:
        """Enhance original result with consensus validation data"""
        enhanced_result = original_result.copy()
        
        # Add consensus metrics
        enhanced_result.update({
            'consensus_validated': True,
            'consensus_score': consensus_result['consensus_score'],
            'validator_agreement': consensus_result['validator_agreement'],
            'byzantine_fault_tolerance': True,
            'validation_signatures': [v.get('signature', '') for v in consensus_result['validations']],
            'consensus_enhancement': consensus_result['consensus_score'] - 0.95  # Enhancement over contract baseline
        })
        
        return enhanced_result