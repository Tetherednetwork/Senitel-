import React from 'react';
import { HistoryItem, ThreatAnalysisResult, CodeAnalysisResult, UrlAnalysisResult, Vulnerability, DnsRecord } from '../types';

const isUrlAnalysis = (result: any): result is UrlAnalysisResult => result && typeof result.riskLevel !== 'undefined' && typeof result.whois !== 'undefined';
const isThreatAnalysis = (result: any): result is ThreatAnalysisResult => result && typeof result.riskLevel !== 'undefined' && typeof result.whois === 'undefined';
const isCodeAnalysis = (result: any): result is CodeAnalysisResult => result && Array.isArray(result.vulnerabilities);

const diffClass = 'bg-sentinel-yellow/10 border border-dashed border-sentinel-yellow/50';

const ComparisonCard: React.FC<{ title: string; children: React.ReactNode; }> = ({ title, children }) => (
    <div className="bg-sentinel-blue-light/50 rounded-none p-4">
        <h3 className="text-lg font-bold text-sentinel-cyan mb-3">{title}</h3>
        {children}
    </div>
);

const CompareValue: React.FC<{ label: string, val1: any, val2: any }> = ({ label, val1, val2 }) => (
    <div className={`p-2 rounded-none ${val1 !== val2 ? diffClass : ''}`}>
        <div className="text-sm text-sentinel-gray">{label}</div>
        <div className="grid grid-cols-2 gap-2 font-mono text-sm">
            <div className="text-white truncate" title={String(val1)}>{val1 ?? 'N/A'}</div>
            <div className="text-white truncate" title={String(val2)}>{val2 ?? 'N/A'}</div>
        </div>
    </div>
);

const CompareThreats: React.FC<{ r1: ThreatAnalysisResult, r2: ThreatAnalysisResult }> = ({ r1, r2 }) => (
    <div className="space-y-4">
        <ComparisonCard title="Risk Assessment">
            <CompareValue label="Risk Level" val1={r1.riskLevel} val2={r2.riskLevel} />
            <CompareValue label="Confidence" val1={`${r1.confidenceScore}%`} val2={`${r2.confidenceScore}%`} />
        </ComparisonCard>
         <ComparisonCard title="Explanation">
            <div className="grid grid-cols-2 gap-4 text-sm text-sentinel-gray">
                <p className={`p-2 rounded-none ${r1.explanation !== r2.explanation ? diffClass : ''}`}>{r1.explanation}</p>
                <p className={`p-2 rounded-none ${r1.explanation !== r2.explanation ? diffClass : ''}`}>{r2.explanation}</p>
            </div>
        </ComparisonCard>
    </div>
);

const CompareCode: React.FC<{ r1: CodeAnalysisResult, r2: CodeAnalysisResult }> = ({ r1, r2 }) => (
    <ComparisonCard title="Vulnerabilities">
        <div className="grid grid-cols-2 gap-4 text-sm text-sentinel-gray">
            <ul className="list-disc list-inside space-y-1">
                {r1.vulnerabilities.map(v => <li key={v.vulnerability}>{v.vulnerability} ({v.severity})</li>)}
            </ul>
             <ul className="list-disc list-inside space-y-1">
                {r2.vulnerabilities.map(v => <li key={v.vulnerability}>{v.vulnerability} ({v.severity})</li>)}
            </ul>
        </div>
    </ComparisonCard>
);

const CompareUrls: React.FC<{ r1: UrlAnalysisResult, r2: UrlAnalysisResult }> = ({ r1, r2 }) => (
     <div className="space-y-4">
        <CompareThreats r1={r1} r2={r2} />
        <ComparisonCard title="WHOIS Details">
            <CompareValue label="Registrar" val1={r1.whois.registrar} val2={r2.whois.registrar} />
            <CompareValue label="Created" val1={r1.whois.creationDate} val2={r2.whois.creationDate} />
            <CompareValue label="Expires" val1={r1.whois.expirationDate} val2={r2.whois.expirationDate} />
        </ComparisonCard>
         <ComparisonCard title="DNS Records">
            <div className="grid grid-cols-2 gap-4 text-xs font-mono text-sentinel-gray">
                <div>{r1.dnsRecords.map(d => <div key={`${d.type}-${d.value}`}>{d.type} {d.value}</div>)}</div>
                <div>{r2.dnsRecords.map(d => <div key={`${d.type}-${d.value}`}>{d.type} {d.value}</div>)}</div>
            </div>
         </ComparisonCard>
    </div>
)

export const ComparisonView: React.FC<{
    item1: HistoryItem;
    item2: HistoryItem;
    onClose: () => void;
}> = ({ item1, item2, onClose }) => {

    const renderMismatchedTypes = () => (
        <div className="text-center p-8">
            <h2 className="text-2xl font-bold text-white mb-2">Mismatched Tool Types</h2>
            <p className="text-sentinel-gray">Cannot perform a detailed comparison between a '{item1.tool}' and a '{item2.tool}' scan.</p>
        </div>
    );
    
    const renderContent = () => {
        if (item1.tool !== item2.tool) {
            return renderMismatchedTypes();
        }
        if (isUrlAnalysis(item1.result) && isUrlAnalysis(item2.result)) {
            return <CompareUrls r1={item1.result} r2={item2.result} />;
        }
         if (isThreatAnalysis(item1.result) && isThreatAnalysis(item2.result)) {
            return <CompareThreats r1={item1.result} r2={item2.result} />;
        }
        if (isCodeAnalysis(item1.result) && isCodeAnalysis(item2.result)) {
            return <CompareCode r1={item1.result} r2={item2.result} />;
        }
        return <p>Unsupported result types for comparison.</p>;
    };

    return (
        <div 
            className="fixed inset-0 bg-sentinel-blue/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="comparison-title"
        >
            <div 
                className="bg-sentinel-blue border border-dashed border-sentinel-cyan/20 rounded-none w-full max-w-4xl max-h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b border-dashed border-sentinel-blue-light">
                    <h2 id="comparison-title" className="text-2xl font-bold text-white">Comparison Report</h2>
                    <button onClick={onClose} className="text-sentinel-gray hover:text-white transition-colors">&times;</button>
                </header>

                <div className="p-6 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-4 mb-6 text-center text-sm">
                        <div className="bg-sentinel-blue-light/50 p-2 rounded-none">
                            <p className="font-bold text-white font-mono truncate" title={item1.content}>{item1.content}</p>
                            <p className="text-sentinel-gray">{item1.timestamp.toLocaleString()}</p>
                        </div>
                        <div className="bg-sentinel-blue-light/50 p-2 rounded-none">
                            <p className="font-bold text-white font-mono truncate" title={item2.content}>{item2.content}</p>
                             <p className="text-sentinel-gray">{item2.timestamp.toLocaleString()}</p>
                        </div>
                    </div>
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};