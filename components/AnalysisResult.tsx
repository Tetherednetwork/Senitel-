import React, { useState } from 'react';
import { ThreatAnalysisResult, CodeAnalysisResult, RiskLevel, Vulnerability, UrlAnalysisResult, PingResult, Tool } from '../types';
import { ChatInterface } from './ChatInterface';

const isUrlAnalysis = (result: any): result is UrlAnalysisResult => {
    return result && typeof result.riskLevel !== 'undefined' && typeof result.whois !== 'undefined';
};
const isThreatAnalysis = (result: any): result is ThreatAnalysisResult => {
    return result && typeof result.riskLevel !== 'undefined' && typeof result.whois === 'undefined';
};
const isCodeAnalysis = (result: any): result is CodeAnalysisResult => {
    return result && Array.isArray(result.vulnerabilities);
};
const isPingResult = (result: any): result is PingResult => {
    return result && typeof result.packetLossPercentage !== 'undefined';
};


const getRiskColorClasses = (riskLevel: RiskLevel): { border: string; bg: string; text: string; } => {
    switch (riskLevel) {
        case 'Safe':
            return { border: 'border-sentinel-green/50', bg: 'bg-sentinel-green/10', text: 'text-sentinel-green' };
        case 'Suspicious':
            return { border: 'border-sentinel-yellow/50', bg: 'bg-sentinel-yellow/10', text: 'text-sentinel-yellow' };
        case 'Malicious':
            return { border: 'border-sentinel-red/50', bg: 'bg-sentinel-red/10', text: 'text-sentinel-red' };
        case 'Unknown':
        default:
            return { border: 'border-sentinel-gray/50', bg: 'bg-sentinel-gray/10', text: 'text-sentinel-gray' };
    }
};

const getSeverityColorClasses = (severity: Vulnerability['severity']): string => {
    switch (severity) {
        case 'Critical':
            return 'bg-red-600/20 text-red-400';
        case 'High':
            return 'bg-red-500/20 text-red-500';
        case 'Medium':
            return 'bg-yellow-500/20 text-yellow-400';
        case 'Low':
            return 'bg-blue-500/20 text-blue-400';
        default:
            return 'bg-gray-500/20 text-gray-400';
    }
};

const CheckIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const XCircleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ThreatResult: React.FC<{ result: ThreatAnalysisResult }> = ({ result }) => {
    const riskColor = getRiskColorClasses(result.riskLevel);
    return (
        <div className="p-6 bg-sentinel-blue-light rounded-none border-dashed border border-sentinel-cyan/20 animate-fade-in">
             <h2 className="text-2xl font-bold text-white mb-6 border-b border-dashed border-sentinel-cyan/20 pb-4">Analysis Report</h2>
            <div className={`p-4 rounded-none border-dashed border ${riskColor.border} ${riskColor.bg} flex items-center justify-between mb-6`}>
                <div>
                    <h3 className="text-lg font-bold">Risk Level</h3>
                    <p className={`text-2xl font-semibold ${riskColor.text}`}>{result.riskLevel}</p>
                </div>
                <div className="text-right">
                    <h3 className="text-lg font-bold">Confidence</h3>
                    <p className={`text-2xl font-semibold ${riskColor.text}`}>{result.confidenceScore}%</p>
                </div>
            </div>
            <div>
                <h4 className="text-xl font-semibold text-white mb-2">Explanation</h4>
                <p className="bg-sentinel-blue-light/50 p-4 rounded-none text-sentinel-gray">{result.explanation}</p>
            </div>
            {result.details && result.details.length > 0 && (
                <div className="mt-6">
                    <h4 className="text-xl font-semibold text-white mb-2">Suspicious Elements Found</h4>
                    <ul className="list-[disclosure-closed] list-inside bg-sentinel-blue-light/50 p-4 rounded-none space-y-2">
                        {result.details.map((detail, index) => (
                            <li key={index} className="text-sentinel-gray">{detail}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

const CodeResult: React.FC<{ result: CodeAnalysisResult }> = ({ result }) => {
    return (
        <div className="p-6 bg-sentinel-blue-light rounded-none border-dashed border border-sentinel-cyan/20 animate-fade-in">
             <h2 className="text-2xl font-bold text-white mb-6 border-b border-dashed border-sentinel-cyan/20 pb-4">Analysis Report</h2>
            <div className="mb-6">
                 <h3 className="text-xl font-semibold text-white mb-2">Summary</h3>
                 <p className="bg-sentinel-blue-light/50 p-4 rounded-none text-sentinel-gray">{result.summary}</p>
            </div>
            <div>
                <h3 className="text-xl font-semibold text-white mb-2">Vulnerabilities</h3>
                {result.vulnerabilities.length > 0 ? (
                    <div className="space-y-4">
                        {result.vulnerabilities.map((vuln, index) => (
                             <div key={index} className="bg-sentinel-blue-light/50 p-4 rounded-none border-dashed border border-sentinel-blue-light">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-mono font-bold text-sentinel-cyan">{vuln.vulnerability}</h4>
                                    <span className={`px-2 py-1 text-xs font-bold rounded-none ${getSeverityColorClasses(vuln.severity)}`}>{vuln.severity}</span>
                                </div>
                                <p className="text-sm text-sentinel-gray">{vuln.recommendation}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sentinel-green bg-green-900/20 p-4 rounded-none">No vulnerabilities were found in the provided code snippet.</p>
                )}
            </div>
        </div>
    );
};

const DashboardCard: React.FC<{title: string, children: React.ReactNode}> = ({title, children}) => (
    <div className="bg-sentinel-blue-light/50 rounded-none p-4 border-dashed border border-sentinel-blue-light">
        <h3 className="text-lg font-bold text-sentinel-cyan mb-3">{title}</h3>
        {children}
    </div>
);

const InfoRow: React.FC<{label: string, value: string | null | undefined}> = ({label, value}) => (
    <div className="flex justify-between items-center text-sm py-1.5">
        <span className="text-sentinel-gray">{label}</span>
        <span className="font-mono text-white">{value || 'N/A'}</span>
    </div>
);

const UrlDashboardResult: React.FC<{ result: UrlAnalysisResult }> = ({ result }) => {
    const riskColor = getRiskColorClasses(result.riskLevel);
    const confidenceColor = result.confidenceScore > 75 ? 'bg-sentinel-red' : result.confidenceScore > 40 ? 'bg-sentinel-yellow' : 'bg-sentinel-green';

    return (
        <div className="p-6 bg-sentinel-blue-light rounded-none border-dashed border border-sentinel-cyan/20 animate-fade-in">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-dashed border-sentinel-cyan/20 pb-4">Domain Intelligence Report</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    <DashboardCard title="Risk Summary">
                        <div className={`p-4 rounded-none border-dashed border ${riskColor.border} ${riskColor.bg} flex items-center justify-between mb-4`}>
                            <div>
                                <h3 className="text-base font-bold text-white">Risk Level</h3>
                                <p className={`text-xl font-semibold ${riskColor.text}`}>{result.riskLevel}</p>
                            </div>
                            <div className="text-right w-1/2">
                                <h3 className="text-base font-bold text-white">Confidence Score</h3>
                                <div className="w-full bg-sentinel-blue-light rounded-none h-2.5 mt-2">
                                    <div className={`${confidenceColor} h-2.5 rounded-none`} style={{ width: `${result.confidenceScore}%` }}></div>
                                </div>
                            </div>
                        </div>
                        <p className="text-sm text-sentinel-gray">{result.explanation}</p>
                    </DashboardCard>
                    <DashboardCard title="DNS Records">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-sentinel-gray uppercase bg-sentinel-blue-light">
                                    <tr>
                                        <th className="px-4 py-2">Type</th>
                                        <th className="px-4 py-2">Name</th>
                                        <th className="px-4 py-2">Value</th>
                                    </tr>
                                </thead>
                                <tbody className="font-mono">
                                    {result.dnsRecords.map((record, i) => (
                                        <tr key={i} className="border-b border-dashed border-sentinel-blue-light">
                                            <td className="px-4 py-2 font-bold text-sentinel-cyan">{record.type}</td>
                                            <td className="px-4 py-2 text-white break-all">{record.name}</td>
                                            <td className="px-4 py-2 text-sentinel-gray break-all">{record.value}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </DashboardCard>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-1 space-y-6">
                    <DashboardCard title="WHOIS Details">
                       <InfoRow label="Registrar" value={result.whois.registrar} />
                       <InfoRow label="Organization" value={result.whois.registrantOrganization} />
                       <InfoRow label="Created" value={result.whois.creationDate} />
                       <InfoRow label="Expires" value={result.whois.expirationDate} />
                    </DashboardCard>
                    <DashboardCard title="Email Security">
                        <div className="space-y-3">
                           <div className="flex items-center gap-3">
                             {result.emailSecurity.spf.configured ? <CheckIcon className="text-sentinel-green"/> : <XCircleIcon className="text-sentinel-red"/>}
                             <span className="font-bold text-white">SPF</span>
                           </div>
                           <div className="flex items-center gap-3">
                             {result.emailSecurity.dmarc.configured ? <CheckIcon className="text-sentinel-green"/> : <XCircleIcon className="text-sentinel-red"/>}
                             <span className="font-bold text-white">DMARC</span>
                           </div>
                           <div className="flex items-center gap-3">
                             {result.emailSecurity.dkim.configured ? <CheckIcon className="text-sentinel-green"/> : <XCircleIcon className="text-sentinel-red"/>}
                             <span className="font-bold text-white">DKIM</span>
                           </div>
                        </div>
                    </DashboardCard>
                     <DashboardCard title="SSL Certificate">
                       <InfoRow label="Issuer" value={result.ssl.issuer} />
                       <InfoRow label="Subject" value={result.ssl.subject} />
                       <InfoRow label="Valid From" value={result.ssl.validFrom} />
                       <InfoRow label="Valid To" value={result.ssl.validTo} />
                    </DashboardCard>
                </div>
            </div>
        </div>
    );
};

const PingResultDisplay: React.FC<{ result: PingResult }> = ({ result }) => {
    const statusColor = result.status === 'Online' ? 'text-sentinel-green' : 'text-sentinel-red';
    return (
        <div className="p-6 bg-sentinel-blue-light rounded-none border-dashed border border-sentinel-cyan/20 animate-fade-in">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-dashed border-sentinel-cyan/20 pb-4">Ping Result</h2>
            <div className="bg-sentinel-blue/50 p-4 rounded-none font-mono text-sm">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <p className="text-sentinel-gray">Pinging <span className="text-white font-bold">{result.host}</span></p>
                        <p className="text-sentinel-gray">Resolved IP: <span className="text-white font-bold">{result.ipAddress}</span></p>
                    </div>
                    <p className={`text-xl font-bold ${statusColor}`}>{result.status}</p>
                </div>
                
                <div className="border-t border-dashed border-sentinel-blue-light pt-4">
                    <h3 className="text-sentinel-cyan font-bold mb-2">Statistics:</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="bg-sentinel-blue-light/50 p-2 rounded-none">
                            <p className="text-sentinel-gray text-xs">Transmitted</p>
                            <p className="text-white text-lg font-bold">{result.packetsTransmitted}</p>
                        </div>
                         <div className="bg-sentinel-blue-light/50 p-2 rounded-none">
                            <p className="text-sentinel-gray text-xs">Received</p>
                            <p className="text-white text-lg font-bold">{result.packetsReceived}</p>
                        </div>
                         <div className="bg-sentinel-blue-light/50 p-2 rounded-none">
                            <p className="text-sentinel-gray text-xs">Packet Loss</p>
                            <p className="text-white text-lg font-bold">{result.packetLossPercentage}%</p>
                        </div>
                        <div className="bg-sentinel-blue-light/50 p-2 rounded-none col-span-2 md:col-span-1">
                            <p className="text-sentinel-gray text-xs">Avg. Latency</p>
                            <p className="text-white text-lg font-bold">{result.avgLatencyMs.toFixed(2)} ms</p>
                        </div>
                    </div>
                     <div className="grid grid-cols-2 gap-4 text-center mt-4">
                        <div className="bg-sentinel-blue-light/50 p-2 rounded-none">
                            <p className="text-sentinel-gray text-xs">Min / Max Latency</p>
                            <p className="text-white font-bold">{result.minLatencyMs.toFixed(2)}ms / {result.maxLatencyMs.toFixed(2)}ms</p>
                        </div>
                         <div className="bg-sentinel-blue-light/50 p-2 rounded-none">
                            <p className="text-sentinel-gray text-xs">Summary</p>
                            <p className="text-white font-bold">{result.summary}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const AnalysisResult: React.FC<{
    tool: Tool;
    content: string;
    result: ThreatAnalysisResult | CodeAnalysisResult | UrlAnalysisResult | PingResult | null;
}> = ({ tool, content, result }) => {
    const [isChatVisible, setIsChatVisible] = useState(false);

    if (!result) return null;

    return (
        <div className="mt-8">
            {isPingResult(result) && <PingResultDisplay result={result} />}
            {isUrlAnalysis(result) && <UrlDashboardResult result={result} />}
            {isThreatAnalysis(result) && <ThreatResult result={result} />}
            {isCodeAnalysis(result) && <CodeResult result={result} />}

            {!isChatVisible ? (
                <div className="mt-6 text-center p-4">
                    <button
                        onClick={() => setIsChatVisible(true)}
                        className="bg-sentinel-blue-light text-sentinel-cyan font-bold py-3 px-6 rounded-none hover:bg-sentinel-cyan/10 border border-dashed border-sentinel-cyan/50 transition duration-300 flex items-center gap-3 mx-auto"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.08-3.242A8.835 8.835 0 012 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM4.416 14.616A6.83 6.83 0 0010 15c3.314 0 6-2.686 6-6s-2.686-6-6-6-6 2.686-6 6c0 1.314.426 2.535 1.146 3.554l.758 1.065z" clipRule="evenodd" />
                        </svg>
                        Ask a Follow-up Question
                    </button>
                </div>
            ) : (
                <ChatInterface analysisContext={{ tool, content, result }} />
            )}
        </div>
    );
};
