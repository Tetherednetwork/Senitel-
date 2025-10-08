import React, { useState, useCallback } from 'react';
import { analyzeContent } from '../services/geminiService';
// Fix: Updated imports to only include necessary types for this component.
import { Tool, CodeAnalysisResult, HistoryItem } from '../types';
import { Loader } from './Loader';
import { AnalysisResult } from './AnalysisResult';

const MAX_CODE_LENGTH_WARNING = 10000;

export const CodeScanner: React.FC<{ onAnalysisComplete: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void }> = ({ onAnalysisComplete }) => {
    const [code, setCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    // Fix: Specialized the state to only hold CodeAnalysisResult, which is what this component deals with.
    const [result, setResult] = useState<CodeAnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = useCallback(async () => {
        if (!code.trim()) {
            setError('Please paste a code snippet to analyze.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const analysisResult = await analyzeContent(Tool.Code, code);
            // Fix: Cast the result from analyzeContent to the more specific CodeAnalysisResult type to match the state.
            setResult(analysisResult as CodeAnalysisResult);
            onAnalysisComplete({
                tool: Tool.Code,
                content: code,
                result: analysisResult,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [code, onAnalysisComplete]);

    return (
        <div className="p-6">
            <h2 className="text-3xl font-bold text-white mb-2">Code Vulnerability Scanner</h2>
            <p className="text-sentinel-gray mb-6">Paste a code snippet to check for common security vulnerabilities.</p>
            
            <div className="flex flex-col gap-4">
                 <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={`function vulnerable(userInput) {\n  const query = "SELECT * FROM users WHERE id = '" + userInput + "'";\n  // ...\n}`}
                    className="w-full h-64 bg-sentinel-blue-light border border-dashed border-sentinel-gray focus:border-sentinel-cyan text-white rounded-none p-4 font-mono text-sm transition duration-300 focus:outline-none focus:ring-0 resize-y"
                    disabled={isLoading}
                />
                 <div className="flex justify-between items-center">
                    <button
                        onClick={handleAnalyze}
                        disabled={isLoading || !code}
                        className="bg-sentinel-cyan text-sentinel-blue font-bold py-3 px-6 rounded-none hover:bg-opacity-80 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed self-start"
                    >
                        {isLoading ? 'Scanning...' : 'Scan Code'}
                    </button>
                    <span className={`text-sm font-mono ${code.length > MAX_CODE_LENGTH_WARNING ? 'text-sentinel-yellow' : 'text-sentinel-gray'}`}>
                        {code.length.toLocaleString()}
                    </span>
                 </div>
            </div>

            {code.length > MAX_CODE_LENGTH_WARNING && (
                 <div className="mt-4 text-center p-3 bg-sentinel-yellow/20 text-sentinel-yellow rounded-none text-sm">
                    Warning: Large code snippets may take longer to analyze.
                 </div>
            )}

            {error && <div className="mt-4 text-center p-3 bg-sentinel-red/20 text-sentinel-red rounded-none">{error}</div>}

            <div className="mt-8">
                {isLoading && <Loader message="Scanning code..."/>}
                {result && <AnalysisResult tool={Tool.Code} content={code} result={result} />}
            </div>
        </div>
    );
};
