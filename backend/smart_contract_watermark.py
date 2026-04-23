"""
smart_contract_watermark.py
Blockchain-inspired smart contract approach to guaranteed watermarking quality.

Target: 85% → 95% success rate improvement
"""

import time
import hashlib
import statistics
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass

@dataclass
class WatermarkContract:
    """Smart contract for watermarking quality guarantees"""
    min_green_ratio: float = 0.88
    min_z_score: float = 18.0
    min_decode_confidence: float = 0.92
    max_attempts: int = 12
    gas_escalation: float = 1.2  # Parameter escalation factor

class SmartContractWatermarker:
    def __init__(self):
        self.contract = WatermarkContract()
        self.execution_log = []
        
    def execute_quality_contract(self, prompt: str, message: str, initial_params: Dict) -> Tuple[Dict, bool]:
        """
        Execute watermarking with smart contract quality guarantees.
        
        Returns: (result, contract_fulfilled)
        """
        print(f"[SmartContract] Executing quality contract for message: '{message}'")
        
        current_params = initial_params.copy()
        
        for attempt in range(self.contract.max_attempts):
            print(f"[SmartContract] Attempt {attempt + 1}/{self.contract.max_attempts}")
            
            # Execute watermark generation
            start_time = time.time()
            result = self._generate_with_contract_params(prompt, message, current_params)
            execution_time = time.time() - start_time
            
            # Verify contract conditions
            contract_fulfilled = self._verify_contract_conditions(result)
            
            # Log execution
            self._log_execution(attempt, result, execution_time, contract_fulfilled)
            
            if contract_fulfilled:
                print(f"[SmartContract] Contract fulfilled in {attempt + 1} attempts")
                return result, True
            
            # Contract not fulfilled - escalate parameters
            current_params = self._escalate_parameters(current_params, attempt)
            print(f"[SmartContract] Escalating parameters: delta={current_params['delta']:.1f}, redundancy={current_params['redundancy']}")
        
        print(f"[SmartContract] Contract failed after {self.contract.max_attempts} attempts")
        return result, False  # Return last attempt even if failed
    
    def _generate_with_contract_params(self, prompt: str, message: str, params: Dict) -> Dict:
        """Generate watermark with current contract parameters"""
        from watermark.processor import MultiBitWatermarkProcessor
        from watermark.encoder import encode_message
        from models.model_manager import generate_watermarked
        
        # Encode message
        encoded = encode_message(message, params['radix'])
        symbols = encoded["symbols"] * params['redundancy']
        
        # Create enhanced processor
        processor = MultiBitWatermarkProcessor(
            symbols=symbols,
            seed=params['seed'],
            radix=params['radix'],
            delta=params['delta'],
            vocab_size=params['vocab_size'],
            adaptive=params['adaptive'],
            entropy_threshold=params['entropy_threshold'],
            secret_key=params.get('secret_key', ''),
            gamma=params.get('gamma', 0.5),
        )
        
        # Generate
        generation_result = generate_watermarked(
            prompt, processor, params['max_new_tokens'], params['model_name']
        )
        
        # Compute quality metrics
        quality_metrics = self._compute_quality_metrics(generation_result, processor)
        
        return {
            **generation_result,
            **quality_metrics,
            'contract_params': params.copy(),
            'processor_symbols': processor.symbols
        }
    
    def _compute_quality_metrics(self, generation_result: Dict, processor) -> Dict:
        """Compute comprehensive quality metrics for contract verification"""
        from watermark.attack_simulator import compute_generation_z_score_fixed
        from watermark.decoder import decode_watermark
        
        token_ids = generation_result['token_ids']
        
        # Z-score calculation
        z_score = compute_generation_z_score_fixed(
            token_ids=token_ids,
            seed=processor.seed,
            radix=processor.radix,
            vocab_size=processor.vocab_size,
            symbols_embedded=processor.symbols,
            secret_key=processor.secret_key
        )
        
        # Green ratio from token log
        token_log = processor.token_log
        green_hits = sum(1 for entry in token_log if entry.get('in_colorlist', False))
        green_ratio = green_hits / len(token_log) if token_log else 0.0
        
        # Decode confidence test
        try:
            _, _, per_symbol_conf = decode_watermark(
                token_ids=token_ids,
                symbol_count=len(processor.symbols),
                radix=processor.radix,
                seed=processor.seed,
                bit_length=len(processor.symbols) * 2,  # Assuming radix=4
                vocab_size=processor.vocab_size,
                secret_key=processor.secret_key
            )
            decode_confidence = statistics.mean(per_symbol_conf) if per_symbol_conf else 0.0
        except Exception as e:
            print(f"[SmartContract] Decode test failed: {e}")
            decode_confidence = 0.0
        
        # Mean entropy
        entropies = [entry.get('entropy_before', 0) for entry in token_log if entry.get('entropy_before')]
        mean_entropy = statistics.mean(entropies) if entropies else 0.0
        
        return {
            'z_score': z_score,
            'green_ratio': green_ratio,
            'decode_confidence': decode_confidence,
            'mean_entropy': mean_entropy,
            'token_log': token_log
        }
    
    def _verify_contract_conditions(self, result: Dict) -> bool:
        """Verify if result meets smart contract conditions"""
        conditions = [
            result['green_ratio'] >= self.contract.min_green_ratio,
            result['z_score'] >= self.contract.min_z_score,
            result['decode_confidence'] >= self.contract.min_decode_confidence
        ]
        
        fulfilled = all(conditions)
        
        print(f"[SmartContract] Contract verification:")
        print(f"  Green ratio: {result['green_ratio']:.3f} >= {self.contract.min_green_ratio} ✅" if conditions[0] else f"  Green ratio: {result['green_ratio']:.3f} >= {self.contract.min_green_ratio} ❌")
        print(f"  Z-score: {result['z_score']:.3f} >= {self.contract.min_z_score} ✅" if conditions[1] else f"  Z-score: {result['z_score']:.3f} >= {self.contract.min_z_score} ❌")
        print(f"  Decode confidence: {result['decode_confidence']:.3f} >= {self.contract.min_decode_confidence} ✅" if conditions[2] else f"  Decode confidence: {result['decode_confidence']:.3f} >= {self.contract.min_decode_confidence} ❌")
        
        return fulfilled
    
    def _escalate_parameters(self, params: Dict, attempt: int) -> Dict:
        """Escalate parameters like blockchain gas price adjustment"""
        escalated = params.copy()
        
        # Increase delta (watermark strength)
        escalated['delta'] = min(params['delta'] * self.contract.gas_escalation, 10.0)
        
        # Add redundancy every 3 attempts
        if attempt > 0 and (attempt + 1) % 3 == 0:
            escalated['redundancy'] = min(params['redundancy'] + 1, 3)
        
        # Increase token count for more embedding opportunities
        escalated['max_new_tokens'] = min(params['max_new_tokens'] + 20, 500)
        
        # Lower entropy threshold for stronger watermarking
        escalated['entropy_threshold'] = max(params['entropy_threshold'] - 0.1, 2.0)
        
        # Adjust seed to try different positioning
        escalated['seed'] = params['seed'] + (attempt + 1) * 1000
        
        return escalated
    
    def _log_execution(self, attempt: int, result: Dict, execution_time: float, contract_fulfilled: bool):
        """Log contract execution for analysis"""
        log_entry = {
            'attempt': attempt,
            'execution_time': execution_time,
            'green_ratio': result['green_ratio'],
            'z_score': result['z_score'],
            'decode_confidence': result['decode_confidence'],
            'contract_fulfilled': contract_fulfilled,
            'timestamp': time.time()
        }
        self.execution_log.append(log_entry)
    
    def get_execution_statistics(self) -> Dict:
        """Get performance statistics from contract executions"""
        if not self.execution_log:
            return {}
        
        successful_executions = [log for log in self.execution_log if log['contract_fulfilled']]
        
        return {
            'total_executions': len(self.execution_log),
            'successful_executions': len(successful_executions),
            'success_rate': len(successful_executions) / len(self.execution_log),
            'avg_attempts_to_success': statistics.mean([log['attempt'] + 1 for log in successful_executions]) if successful_executions else 0,
            'avg_execution_time': statistics.mean([log['execution_time'] for log in self.execution_log]),
            'avg_quality_scores': {
                'green_ratio': statistics.mean([log['green_ratio'] for log in successful_executions]) if successful_executions else 0,
                'z_score': statistics.mean([log['z_score'] for log in successful_executions]) if successful_executions else 0,
                'decode_confidence': statistics.mean([log['decode_confidence'] for log in successful_executions]) if successful_executions else 0
            }
        }