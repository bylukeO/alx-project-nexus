// src/api.ts
const API_URL = "https://app.polling.com/quick-poll";
const POLL_ID = "?qTitle=What's+your+favorite+frontend+framework&type=radio&a=React&a=Vue&a=Angular";

export const getPoll = async () => {
    try {
        const response = await fetch(`${API_URL}${POLL_ID}`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Failed to fetch poll:", error);
        return null;
    }
};

export const postVote = async (optionIndex: number) => {
    try {
        const response = await fetch(`${API_URL}/vote`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ optionIndex }),
        });
        if (!response.ok) {
            throw new Error('Failed to submit vote');
        }
        const result = await response.json();
        return result;
    } catch (error) {
        console.error("Failed to post vote:", error);
        return null;
    }
};