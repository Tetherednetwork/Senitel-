import React, { useState, useCallback } from 'react';
import { analyzeContent } from '../services/geminiService';
// Fix: Updated imports to only include necessary types for this component.
import { Tool, ThreatAnalysisResult, HistoryItem } from '../types';
import { Loader } from './Loader';
import { AnalysisResult } from './AnalysisResult';

const MAX_EMAIL_LENGTH = 15000;

export const EmailAnalyzer: React.FC<{ onAnalysisComplete: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void }> = ({ onAnalysisComplete }) => {
    const [emailContent, setEmailContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    // Fix: Specialized the state to only hold ThreatAnalysisResult, which is what this component deals with.
    const [result, setResult] = useState<ThreatAnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = useCallback(async () => {
        if (!emailContent.trim()) {
            setError('Please paste the email content to analyze.');
            return;
        }
        if (emailContent.length > MAX_EMAIL_LENGTH) {
            setError(`Email content is too long. Please limit it to ${MAX_EMAIL_LENGTH.toLocaleString()} characters.`);
            return;
        }

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const analysisResult = await analyzeContent(Tool.Email, emailContent);
            // Fix: Cast the result from analyzeContent to the more specific ThreatAnalysisResult type to match the state.
            setResult(analysisResult as ThreatAnalysisResult);
            onAnalysisComplete({
                tool: Tool.Email,
                content: emailContent,
                result: analysisResult,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [emailContent, onAnalysisComplete]);
    
    return (
        <div className="p-6">
            <h2 className="text-3xl font-bold text-white mb-2">Suspicious Email Inspector</h2>
            <p className="text-sentinel-gray mb-6">Paste the full email content (including headers) to scan for scams or malicious intent.</p>

            <div className="flex flex-col gap-4">
                <textarea
                    value={emailContent}
                    onChange={(e) => setEmailContent(e.target.value)}
                    placeholder="Paste full email source here..."
                    className="w-full h-64 bg-sentinel-blue-light border border-dashed border-sentinel-gray focus:border-sentinel-cyan text-white rounded-none p-4 font-mono text-sm transition duration-300 focus:outline-none focus:ring-0 resize-y"
                    disabled={isLoading}
                />
                <div className="flex justify-between items-center">
                    <button
                        onClick={handleAnalyze}
                        disabled={isLoading || !emailContent}
                        className="bg-sentinel-cyan text-sentinel-blue font-bold py-3 px-6 rounded-none hover:bg-opacity-80 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed self-start"
                    >
                        {isLoading ? 'Analyzing...' : 'Inspect Email'}
                    </button>
                     <span className={`text-sm font-mono ${emailContent.length > MAX_EMAIL_LENGTH ? 'text-sentinel-red' : 'text-sentinel-gray'}`}>
                        {emailContent.length.toLocaleString()} / {MAX_EMAIL_LENGTH.toLocaleString()}
                    </span>
                </div>
            </div>
            
            {error && <div className="mt-4 text-center p-3 bg-sentinel-red/20 text-sentinel-red rounded-none">{error}</div>}

            <div className="mt-8">
                {isLoading && <Loader />}
                {result && <AnalysisResult tool={Tool.Email} content={emailContent} result={result} />}
            </div>
        </div>
    );
};
