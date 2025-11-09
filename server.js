/**
 * # 🧑‍💻 Module de Formation API Groq (Node.js/Express) - Mise à jour pour API x.ai
 *
 * Contexte : Ajout d'un endpoint pour appeler l'API Grok-4 (x.ai) en plus de l'API Groq existante.
 *
 * Prérequis : 
 * 1. Installer le SDK Groq et Express (npm install groq-sdk express)
 * 2. Définir les clés API dans les variables d'environnement (GROQ_API_KEY et XAI_API_KEY)
 */

// 1. Initialisation des dépendances et du serveur Express
const express = require('express');
const Groq = require('groq-sdk');
const http = require('http'); 
const app = express();
const port = 3000;

// IMPORTANT: Les clés API doivent être définies dans les variables d'environnement
const XAI_API_KEY = process.env.XAI_API_KEY; 
const groq = new Groq({});

// Middleware pour analyser le corps des requêtes JSON
app.use(express.json());

// Servir les fichiers statiques depuis le dossier 'docs'
app.use(express.static('docs')); 

// --- NOUVELLE FONCTION : Appel direct à l'API x.ai (Grok-4) ---
/**
 * 🤖 Appelle l'API Grok-4 (x.ai) de manière synchrone.
 * @param {string} userPrompt - La question de l'utilisateur.
 * @returns {Promise<object>} La réponse JSON de l'API.
 */
async function callXaiGrokApi(userPrompt) {
    if (!XAI_API_KEY) {
        throw new Error("Erreur de Configuration: La variable d'environnement XAI_API_KEY n'est pas définie.");
    }
    
    const payload = {
        messages: [
            {
                role: "system",
                content: "You are Grok, a highly intelligent, helpful AI assistant."
            },
            {
                role: "user",
                content: userPrompt
            }
        ],
        model: "grok-4",
        stream: false 
    };

    try {
        // Logique d'itération : Appel direct via fetch
        const response = await fetch('https://api.x.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${XAI_API_KEY}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`Erreur API x.ai: ${response.status} - ${errorBody}`);
        }

        const data = await response.json();
        return data;

    } catch (error) {
        console.error("Échec de l'appel à l'API x.ai:", error);
        throw new Error(`Échec de la communication Grok-4: ${error.message}`);
    }
}

// --- NOUVEL ENDPOINT : Requête Synchrone Grok-4 (x.ai) ---
// Description : Endpoint pour tester l'API Grok-4.
app.post('/api/grok-4/sync', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
        return res.status(400).json({ error: "Le champ 'prompt' est requis." });
    }

    console.log(`Requête Grok-4 reçue : "${prompt}"`);

    try {
        const result = await callXaiGrokApi(prompt);
        
        // Extraction rigoureuse de la réponse
        const responseText = result.choices[0]?.message?.content || "Réponse Grok-4 vide.";
        
        res.json({
            message: responseText,
            model_used: result.model,
            usage: result.usage, // Si Grok-4 fournit un objet usage
            raw_response: result
        });
        
    } catch (error) {
        // Gestion rigoureuse des erreurs
        console.error("Erreur lors de la requête Grok-4 synchrone:", error.message);
        res.status(500).json({ error: error.message || "Échec de la communication avec l'API Grok-4." });
    }
});


// --- 2. Algorithme : Requête de Chat Synchrone Simple (Groq SDK) ---
// ... (Le reste de votre code existant pour Groq SDK reste ici)
app.post('/api/chat/sync', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
        return res.status(400).json({ error: "Le champ 'prompt' est requis." });
    }

    console.log(`Requête synchrone (Groq SDK) reçue : "${prompt}"`);

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "Tu es un assistant de programmation (DevOps/Full-Stack) très rigoureux et concis." },
                { role: "user", content: prompt }
            ],
            model: "llama-3.1-8b-instant", 
            temperature: 0.7,
        });

        const responseText = chatCompletion.choices[0]?.message?.content || "Erreur: Contenu de la réponse vide.";
        res.json({
            message: responseText,
            model_used: chatCompletion.model,
            usage: chatCompletion.usage,
        });

    } catch (error) {
        console.error("Erreur lors de la requête Groq synchrone:", error);
        res.status(500).json({ error: "Échec de la communication avec l'API Groq." });
    }
});

// --- 3. Algorithme : Requête de Chat en Streaming (SSE) (Groq SDK) ---
// ... (Votre code pour /api/chat/stream reste inchangé)
app.post('/api/chat/stream', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
        return res.status(400).send("Le champ 'prompt' est requis.");
    }

    console.log(`Requête streaming reçue : "${prompt}"`);

    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
    });

    try {
        const stream = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "Tu es un assistant de programmation (DevOps/Full-Stack) qui stream sa réponse." },
                { role: "user", content: prompt }
            ],
            model: "llama-3.1-8b-instant",
            stream: true, 
        });

        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;

            if (content) {
                res.write(`data: ${JSON.stringify({ text: content })}\n\n`);
            }
        }

        res.write('data: [DONE]\n\n');
        res.end();

    } catch (error) {
        console.error("Erreur lors de la requête Groq streaming:", error);
        res.write(`data: ${JSON.stringify({ error: "Échec du streaming avec l'API Groq." })}\n\n`);
        res.end();
    }
});

// 4. Démarrage du Serveur
const server = http.createServer(app);
server.listen(port, () => {
    console.log(`✅ Serveur Express démarré sur http://localhost:${port}`);
    console.log(`Endpoints disponibles :`);
    console.log(`   - GET / (Sert index.html depuis /docs)`);
    console.log(`   - POST /api/chat/sync  (Groq SDK - llama-3.1)`);
    console.log(`   - POST /api/chat/stream (Groq SDK - streaming)`);
    console.log(`   - POST /api/grok-4/sync (x.ai API - grok-4)`); // Documentation du nouvel endpoint
});

// --- Bug/Solution (Rappel Agile/Rigoureux) ---
// Cause: Erreur '401 Unauthorized' (Authentification) sur Grok-4.
// Solution: Vérifiez que la variable d'environnement **XAI_API_KEY** est correctement définie et valide.