"""
Telemetry suppression module - import this FIRST to disable ChromaDB telemetry
"""
import os
import sys
import warnings
from io import StringIO

# Disable telemetry before any ChromaDB imports
os.environ["ANONYMIZED_TELEMETRY"] = "False"
os.environ["CHROMA_TELEMETRY"] = "False"

# Suppress warnings
warnings.filterwarnings('ignore')

class SuppressStderr:
    """Context manager to suppress stderr output"""
    def __enter__(self):
        self.old_stderr = sys.stderr
        sys.stderr = StringIO()
        return self
    
    def __exit__(self, *args):
        sys.stderr = self.old_stderr

# Global stderr suppressor for telemetry messages
_stderr_filter = None

class FilteredStderr:
    """Filter stderr to remove telemetry messages"""
    def __init__(self, original_stderr):
        self.original_stderr = original_stderr
        
    def write(self, text):
        # Filter out telemetry error messages
        if 'Failed to send telemetry' not in text and 'capture() takes' not in text:
            self.original_stderr.write(text)
    
    def flush(self):
        self.original_stderr.flush()
    
    def __getattr__(self, name):
        return getattr(self.original_stderr, name)

# Install stderr filter
if not isinstance(sys.stderr, FilteredStderr):
    sys.stderr = FilteredStderr(sys.stderr)

# Monkey patch the telemetry module
def disable_chromadb_telemetry():
    """Completely disable ChromaDB telemetry"""
    try:
        import chromadb.telemetry.product.telemetry as telemetry_module
        
        # Replace the capture function with a no-op
        def no_op_capture(*args, **kwargs):
            pass
        
        if hasattr(telemetry_module, 'Telemetry'):
            telemetry_module.Telemetry.capture = no_op_capture
        
        # Also patch the singleton instance if it exists
        try:
            from chromadb.telemetry.product import telemetry
            telemetry.capture = no_op_capture
        except:
            pass
            
    except Exception:
        pass  # Silently fail if telemetry module structure changes

# Run on import
disable_chromadb_telemetry()

