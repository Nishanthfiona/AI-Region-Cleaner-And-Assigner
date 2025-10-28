import type { CleanedLead } from '../types';

export const cleanAndExtractLeadData = async (lines: string[], source: string | null): Promise<CleanedLead[]> => {
    try {
        const response = await fetch('/api/process-leads', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ lines, source }),
        });

        if (!response.ok) {
            let errorMessage = `Request failed with status ${response.status}.`;
            try {
                // Attempt to get more specific error details from the server's response
                const errorData = await response.json();
                if (errorData && errorData.message) {
                    errorMessage = `Error ${response.status}: ${errorData.message}`;
                }
            } catch (jsonError) {
                // If the response body isn't valid JSON, we can't get more details.
                console.error("Could not parse error response JSON:", jsonError);
                errorMessage = `An unexpected server error occurred (Status: ${response.status}). Please check the server logs.`;
            }
            throw new Error(errorMessage);
        }

        const result = await response.json();
        return result.leads;

    } catch (error) {
        console.error("Error calling backend service:", error);
        if (error instanceof Error) {
           // Re-throw the specific error message from the block above or network error.
           throw new Error(`Failed to communicate with the processing service: ${error.message}`);
        }
        throw new Error("An unknown network error occurred while trying to process leads.");
    }
};