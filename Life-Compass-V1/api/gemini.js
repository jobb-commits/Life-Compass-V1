export default async function handler(req, res) {
    // 1. Security check this should only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
    }

    // 2. Fetch the prompt sent from your frontend
    const { prompt } = req.body;
    
    if (!prompt) {
        return res.status(400).json({ error: 'Missing prompt in request body.' });
    }

    // 3. Get API key from Vercel's Environment Variables (I set this up in vercel for security purposes)
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: 'Server configuration error: API key missing.' });
    }

    try {
        // 4. Securely call the Gemini API from the server
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: "POST",
            headers: { 
                "Content-Type": "application/json" 
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { 
                    response_mime_type: "application/json" // Force JSON output
                }
            })
        });

        // 5. Catch errors from Google's API
        if (!response.ok) {
            const errorText = await response.text();
            console.error("Gemini API Error:", errorText);
            return res.status(response.status).json({ error: 'Failed to fetch from Gemini API' });
        }

        const data = await response.json();
        
        // 6. Send the successful data back to your frontend
        return res.status(200).json(data);

    } catch (error) {
        // Catch network errors or crashes
        console.error("Backend Error:", error);
        return res.status(500).json({ error: 'Internal server error while connecting to AI.' });
    }
}