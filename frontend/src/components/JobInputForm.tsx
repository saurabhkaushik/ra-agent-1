import { useState } from 'react';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Loader2, Upload } from 'lucide-react';
import { useMatchStore } from '../store/matchStore';

export function JobInputForm() {
  const { jobText, setJobText, fetchMatches, loading, clearResults } = useMatchStore();
  const [localJobText, setLocalJobText] = useState(jobText);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (localJobText.trim().length < 50) {
      setValidationError('Job description must be at least 50 characters long.');
      return;
    }
    
    setValidationError(null);
    setJobText(localJobText);
    await fetchMatches(localJobText);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setLocalJobText(text);
        setValidationError(null);
      };
      reader.readAsText(file);
    } else {
      setValidationError('Please upload a valid .txt file.');
    }
  };

  const handleClear = () => {
    setLocalJobText('');
    setJobText('');
    clearResults();
    setValidationError(null);
  };

  return (
    <div className="w-full space-y-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Job Description</h2>
        <p className="text-sm text-muted-foreground">
          Paste or upload a job description to find matching candidates
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Textarea
            placeholder="Paste job description here... (minimum 50 characters)&#10;&#10;Example:&#10;We are looking for a Senior Full Stack Developer with 5+ years of experience in React, Node.js, and TypeScript. The ideal candidate should have experience with cloud platforms (AWS/Azure), microservices architecture, and modern DevOps practices..."
            value={localJobText}
            onChange={(e) => {
              setLocalJobText(e.target.value);
              setValidationError(null);
            }}
            className="min-h-[300px] resize-y"
            disabled={loading}
          />
          
          {validationError && (
            <p className="text-sm text-destructive">{validationError}</p>
          )}
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{localJobText.length} characters</span>
            {localJobText.length >= 50 && (
              <span className="text-green-600">✓ Valid length</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="file-upload"
            className="cursor-pointer"
          >
            <div className="flex items-center gap-2 px-4 py-2 border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
              <Upload className="h-4 w-4" />
              <span className="text-sm">Upload .txt file</span>
            </div>
            <input
              id="file-upload"
              type="file"
              accept=".txt"
              onChange={handleFileUpload}
              className="hidden"
              disabled={loading}
            />
          </label>
        </div>

        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={loading || localJobText.trim().length < 50}
            className="flex-1"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Finding Matches...
              </>
            ) : (
              'Find Matches'
            )}
          </Button>
          
          <Button
            type="button"
            variant="outline"
            onClick={handleClear}
            disabled={loading}
          >
            Clear
          </Button>
        </div>
      </form>
    </div>
  );
}




