import React, { useState, useMemo } from 'react';
import { HistoryItem, RiskLevel } from '../types';
import { toolIcons } from '../App';

const getRiskColor = (riskLevel: RiskLevel): string => {
    switch (riskLevel) {
        case 'Safe': return 'border-l-sentinel-green';
        case 'Suspicious': return 'border-l-sentinel-yellow';
        case 'Malicious': return 'border-l-sentinel-red';
        default: return 'border-l-sentinel-gray';
    }
};

export const HistoryPanel: React.FC<{ 
    history: HistoryItem[]; 
    onCompare: (id1: string, id2: string) => void;
}> = ({ history, onCompare }) => {
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [searchTerm, setSearchTerm] = useState('');

    const handleSelect = (id: string) => {
        setSelectedIds(prev => {
            const newSelection = new Set(prev);
            if (newSelection.has(id)) {
                newSelection.delete(id);
            } else {
                if (newSelection.size < 2) {
                    newSelection.add(id);
                }
            }
            return newSelection;
        });
    };

    const handleCompareClick = () => {
        if (selectedIds.size === 2) {
            const [id1, id2] = Array.from(selectedIds);
            onCompare(id1, id2);
            setSelectedIds(new Set()); // Clear selection after starting compare
        }
    };

    const filteredHistory = useMemo(() => {
        if (!searchTerm.trim()) {
            return history;
        }
        const lowercasedFilter = searchTerm.toLowerCase();
        return history.filter(item =>
            item.content.toLowerCase().includes(lowercasedFilter) ||
            item.tool.toLowerCase().includes(lowercasedFilter)
        );
    }, [history, searchTerm]);

    return (
        <div className="bg-sentinel-blue-light/30 border border-dashed border-sentinel-blue-light rounded-none p-4">
            <h3 className="text-lg font-bold text-white mb-4">Analysis History</h3>

            <div className="mb-4 relative">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute top-1/2 left-3 -translate-y-1/2 text-sentinel-gray pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                    type="text"
                    placeholder="Filter by keyword or tool..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-sentinel-blue-light/50 border border-dashed border-sentinel-gray focus:border-sentinel-cyan text-white rounded-none p-2 pl-9 font-mono text-sm transition duration-300 focus:outline-none focus:ring-0"
                    aria-label="Search analysis history"
                />
            </div>

            <div className="space-y-2 max-h-[22rem] overflow-y-auto pr-2">
                {filteredHistory.length === 0 ? (
                    <p className="text-sm text-sentinel-gray text-center py-4">
                        {history.length > 0 ? 'No results match your search.' : 'No analyses yet.'}
                    </p>
                ) : (
                    filteredHistory.map(item => {
                        const Icon = toolIcons[item.tool];
                        const riskLevel = 'riskLevel' in item.result ? item.result.riskLevel : undefined;
                        const isSelected = selectedIds.has(item.id);
                        return (
                             <div
                                key={item.id}
                                onClick={() => handleSelect(item.id)}
                                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSelect(item.id)}
                                role="checkbox"
                                aria-checked={isSelected}
                                tabIndex={0}
                                className={`flex items-center p-2 rounded-none cursor-pointer transition-all duration-200 border-l-4 ${riskLevel ? getRiskColor(riskLevel) : 'border-l-sentinel-cyan'} ${isSelected ? 'bg-sentinel-cyan/20' : 'bg-sentinel-blue-light/50 hover:bg-sentinel-blue-light'}`}
                             >
                                <Icon className="h-5 w-5 mr-3 text-sentinel-cyan flex-shrink-0" />
                                <div className="flex-grow overflow-hidden">
                                     <p className="text-sm text-white font-mono truncate" title={item.content}>{item.content}</p>
                                     <p className="text-xs text-sentinel-gray">{item.timestamp.toLocaleTimeString()}</p>
                                </div>
                                <div className={`w-4 h-4 rounded-none border-2 ml-2 transition-all duration-200 flex-shrink-0 ${isSelected ? 'bg-sentinel-cyan border-sentinel-cyan' : 'border-sentinel-gray'}`}/>
                             </div>
                        );
                    })
                )}
            </div>
            <div className="mt-4">
                <button
                    onClick={handleCompareClick}
                    disabled={selectedIds.size !== 2}
                    className="w-full bg-sentinel-cyan text-sentinel-blue font-bold py-2 px-4 rounded-none hover:bg-opacity-80 transition duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Compare ({selectedIds.size}/2)
                </button>
            </div>
        </div>
    );
};