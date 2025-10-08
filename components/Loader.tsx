
import React from 'react';

export const Loader: React.FC<{ message?: string }> = ({ message = "Analyzing..." }) => {
    return (
        <div className="flex flex-col items-center justify-center p-8 text-center bg-sentinel-blue-light/50 rounded-lg">
            <div className="w-12 h-12 border-4 border-sentinel-cyan border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-lg font-semibold text-sentinel-cyan tracking-wider">{message}</p>
            <p className="text-sentinel-gray">Please wait while Gemini analyzes the data.</p>
        </div>
    );
};
