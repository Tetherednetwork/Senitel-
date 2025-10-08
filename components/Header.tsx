
import React from 'react';

const PromptIcon: React.FC = () => (
    <span className="text-2xl font-bold text-sentinel-cyan mr-2">{'>_'}</span>
);


export const Header: React.FC = () => {
    return (
        <header className="p-4 border-b border-dashed border-sentinel-blue-light">
            <div className="container mx-auto flex items-center">
                <PromptIcon />
                <h1 className="text-2xl font-bold text-white tracking-widest uppercase overflow-hidden whitespace-nowrap border-r-4 border-r-transparent animate-typing">
                    Gemini Cyber Sentinel
                </h1>
            </div>
        </header>
    );
};