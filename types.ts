export enum Tool {
    URL = 'URL Analyzer',
    Email = 'Email Inspector',
    Code = 'Code Scanner',
    Ping = 'Network Ping',
}

export type RiskLevel = 'Safe' | 'Suspicious' | 'Malicious' | 'Unknown';

export interface ThreatAnalysisResult {
    riskLevel: RiskLevel;
    confidenceScore: number;
    explanation: string;
    details?: string[];
}

export interface Vulnerability {
    vulnerability: string;
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
    recommendation: string;
}

export interface CodeAnalysisResult {
    vulnerabilities: Vulnerability[];
    summary: string;
}

// New detailed types for URL Analysis
export interface WhoisDetails {
    registrar: string | null;
    creationDate: string | null;
    expirationDate: string | null;
    registrantOrganization: string | null;
}

export interface DnsRecord {
    type: 'A' | 'AAAA' | 'MX' | 'TXT' | 'NS' | 'CNAME';
    name: string;
    value: string;
}

export interface EmailSecurity {
    spf: { configured: boolean; record: string | null };
    dmarc: { configured: boolean; record: string | null };
    dkim: { configured: boolean; selector: string | null };
}

export interface SslDetails {
    issuer: string | null;
    subject: string | null;
    validFrom: string | null;
    validTo: string | null;
}

export interface UrlAnalysisResult extends ThreatAnalysisResult {
    whois: WhoisDetails;
    dnsRecords: DnsRecord[];
    emailSecurity: EmailSecurity;
    ssl: SslDetails;
}

// New type for Ping tool
export interface PingResult {
    ipAddress: string;
    host: string;
    packetsTransmitted: number;
    packetsReceived: number;
    packetLossPercentage: number;
    minLatencyMs: number;
    avgLatencyMs: number;
    maxLatencyMs: number;
    status: 'Online' | 'Offline' | 'Error';
    summary: string;
}


// New type for history tracking
export interface HistoryItem {
    id: string;
    timestamp: Date;
    tool: Tool;
    content: string; // The input that was analyzed
    result: ThreatAnalysisResult | CodeAnalysisResult | UrlAnalysisResult | PingResult;
}

// New type for chat messages
export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}
