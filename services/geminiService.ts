import { GoogleGenAI, Type } from "@google/genai";
import { Tool, ThreatAnalysisResult, CodeAnalysisResult, UrlAnalysisResult, PingResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const threatAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        riskLevel: { 
            type: Type.STRING, 
            enum: ['Safe', 'Suspicious', 'Malicious', 'Unknown'],
            description: "The assessed risk level."
        },
        confidenceScore: { 
            type: Type.NUMBER,
            description: "A score from 0 to 100 representing the confidence in the assessment."
        },
        explanation: { 
            type: Type.STRING,
            description: "A brief explanation of the reasoning behind the assessment."
        },
        details: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of specific suspicious elements found.",
            nullable: true,
        },
    },
    required: ['riskLevel', 'confidenceScore', 'explanation']
};

const urlAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        ...threatAnalysisSchema.properties,
        whois: {
            type: Type.OBJECT,
            properties: {
                registrar: { type: Type.STRING, nullable: true },
                creationDate: { type: Type.STRING, nullable: true },
                expirationDate: { type: Type.STRING, nullable: true },
                registrantOrganization: { type: Type.STRING, nullable: true }
            },
            required: ['registrar', 'creationDate', 'expirationDate', 'registrantOrganization']
        },
        dnsRecords: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, enum: ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME'] },
                    name: { type: Type.STRING },
                    value: { type: Type.STRING }
                },
                required: ['type', 'name', 'value']
            }
        },
        emailSecurity: {
            type: Type.OBJECT,
            properties: {
                spf: {
                    type: Type.OBJECT,
                    properties: {
                        configured: { type: Type.BOOLEAN },
                        record: { type: Type.STRING, nullable: true }
                    },
                    required: ['configured', 'record']
                },
                dmarc: {
                    type: Type.OBJECT,
                    properties: {
                        configured: { type: Type.BOOLEAN },
                        record: { type: Type.STRING, nullable: true }
                    },
                     required: ['configured', 'record']
                },
                dkim: {
                    type: Type.OBJECT,
                    properties: {
                        configured: { type: Type.BOOLEAN },
                        selector: { type: Type.STRING, nullable: true }
                    },
                    required: ['configured', 'selector']
                }
            },
            required: ['spf', 'dmarc', 'dkim']
        },
        ssl: {
            type: Type.OBJECT,
            properties: {
                issuer: { type: Type.STRING, nullable: true },
                subject: { type: Type.STRING, nullable: true },
                validFrom: { type: Type.STRING, nullable: true },
                validTo: { type: Type.STRING, nullable: true }
            },
            required: ['issuer', 'subject', 'validFrom', 'validTo']
        }
    },
    required: [...threatAnalysisSchema.required, 'whois', 'dnsRecords', 'emailSecurity', 'ssl']
};

const codeAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        summary: {
            type: Type.STRING,
            description: "A brief summary of the findings, e.g., 'No critical vulnerabilities found.'"
        },
        vulnerabilities: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    vulnerability: { 
                        type: Type.STRING,
                        description: "The name of the potential vulnerability found."
                    },
                    severity: { 
                        type: Type.STRING,
                        enum: ['Low', 'Medium', 'High', 'Critical'],
                        description: "The severity level of the vulnerability."
                    },
                    recommendation: { 
                        type: Type.STRING,
                        description: "A brief recommendation on how to fix the vulnerability."
                    },
                },
                required: ['vulnerability', 'severity', 'recommendation']
            },
        },
    },
    required: ['summary', 'vulnerabilities']
};

const pingAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        ipAddress: { type: Type.STRING, description: "The resolved IP address of the host." },
        host: { type: Type.STRING, description: "The hostname that was pinged." },
        packetsTransmitted: { type: Type.INTEGER },
        packetsReceived: { type: Type.INTEGER },
        packetLossPercentage: { type: Type.NUMBER },
        minLatencyMs: { type: Type.NUMBER },
        avgLatencyMs: { type: Type.NUMBER },
        maxLatencyMs: { type: Type.NUMBER },
        status: { type: Type.STRING, enum: ['Online', 'Offline', 'Error'] },
        summary: { type: Type.STRING, description: "A brief summary of the ping result." },
    },
    required: ['ipAddress', 'host', 'packetsTransmitted', 'packetsReceived', 'packetLossPercentage', 'minLatencyMs', 'avgLatencyMs', 'maxLatencyMs', 'status', 'summary']
};


const getPromptAndSchema = (tool: Tool, content: string) => {
    switch (tool) {
        case Tool.URL:
            return {
                prompt: `You are a comprehensive cybersecurity analysis engine. Analyze the following URL: ${content}. Provide a complete threat intelligence report in the required JSON format.
1. **Risk Assessment**: Determine if it's phishing or malicious. Provide a 'riskLevel', 'confidenceScore', and 'explanation'.
2. **WHOIS Simulation**: Generate realistic WHOIS data. If the URL seems suspicious, use a recent 'creationDate', a short expiration period, or privacy-protected registrant info.
3. **DNS Records Simulation**: Generate a plausible list of DNS records (A, MX, TXT). For malicious URLs, you might include unusual TXT records or point to known bad IP addresses.
4. **Email Security Analysis**: Simulate a check for SPF, DMARC, and DKIM. Malicious domains often lack these records. Indicate if they are configured.
5. **SSL Certificate Analysis**: Generate plausible SSL certificate details. Phishing sites might use free, short-lived certificates, or have a subject that doesn't quite match the domain.
Combine all this information into a single, cohesive JSON response adhering to the provided schema.`,
                schema: urlAnalysisSchema
            };
        case Tool.Email:
            return {
                prompt: `You are a cybersecurity analyst. Analyze the following email content (headers and body) for signs of phishing, scams, or malware: \n\n${content}\n\n Provide a risk assessment, a confidence score (0-100), and a detailed breakdown of suspicious elements found (e.g., sender spoofing, urgent language, suspicious links, grammatical errors). Respond in the required JSON format.`,
                schema: threatAnalysisSchema
            };
        case Tool.Code:
            return {
                prompt: `You are a senior security engineer. Analyze the following code snippet for potential security vulnerabilities like SQL injection, XSS, insecure deserialization, etc. Code: \n\n${content}\n\n Provide a list of potential vulnerabilities, a severity level for each, and a recommendation for fixing them. If no vulnerabilities are found, state that in the summary. Respond in the required JSON format.`,
                schema: codeAnalysisSchema
            };
        case Tool.Ping:
            return {
                prompt: `You are a network analysis tool. Simulate a 'ping' command to the following host: ${content}. Provide a realistic network ping result in the required JSON format.
1. **Resolution**: Resolve the hostname to a plausible IP address. If it's a non-existent or malicious domain, you can return a common private IP or an error IP.
2. **Packet Simulation**: Simulate sending 4 packets. For known good domains (like google.com), simulate 0% packet loss and low latency. For suspicious or non-existent domains, simulate high packet loss, high latency, or a complete 'Offline' status with a relevant error summary.
3. **Latency**: Generate realistic min, average, and max latency values in milliseconds.
4. **Status**: Set the status to 'Online', 'Offline', or 'Error'.
5. **Summary**: Provide a short, human-readable summary (e.g., 'Host is reachable', 'Request timed out').
Adhere strictly to the provided JSON schema.`,
                schema: pingAnalysisSchema
            };
        default:
            throw new Error("Invalid tool specified.");
    }
};

export const analyzeContent = async (tool: Tool, content: string): Promise<ThreatAnalysisResult | CodeAnalysisResult | UrlAnalysisResult | PingResult> => {
    if (!content.trim()) {
        throw new Error("Content cannot be empty.");
    }
    
    const { prompt, schema } = getPromptAndSchema(tool, content);

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
                temperature: 0.1,
            },
        });
        
        const jsonText = response.text.trim();
        if (!jsonText) {
            throw new Error("API returned an empty response.");
        }

        const parsedResult = JSON.parse(jsonText);
        return parsedResult;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get analysis from Gemini. Please check your API key and network connection.");
    }
};