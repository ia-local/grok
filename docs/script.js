/**
 * # ⚙️ Logique Frontend (script.js) - Mise à jour pour Grok-4 (x.ai)
 *
 * Tâche Agile : Ajouter l'interaction pour le nouvel endpoint Grok-4.
 * Contexte : Réutilisation de la logique synchrone existante.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Références DOM
    const promptInput = document.getElementById('prompt-input');
    const syncButton = document.getElementById('sync-button');
    const streamButton = document.getElementById('stream-button');
    const grokButton = document.getElementById('grok-button'); // NOUVEAU
    const syncOutput = document.getElementById('sync-output');
    const streamOutput = document.getElementById('stream-output');
    const loadingSpinner = document.getElementById('loading-spinner');
// NOUVEAU : Référence Chart.js
    const chartContext = document.getElementById('tokenChart').getContext('2d');
    let tokenChart = null; // Variable globale pour l'instance du graphique
    /**
     * 2. Gestion de l'état (Rigoureux)
     */
    function setUIState(isLoading) {
syncButton.disabled = isLoading;
        streamButton.disabled = isLoading;
        grokButton.disabled = isLoading; 
        promptInput.disabled = isLoading;
        loadingSpinner.style.display = isLoading ? 'block' : 'none';
    }
/**
     * 3. 📊 Algorithme : Mise à jour du graphique de tokens
     * @param {object} usageData - L'objet 'usage' retourné par l'API (ex: {prompt_tokens: 699, ...})
     * @param {string} modelName - Le nom du modèle utilisé.
     */
    function updateTokenChart(usageData, modelName) {
        // Validation rigoureuse des données
        if (!usageData || typeof usageData.total_tokens === 'undefined') {
            console.warn("Données d'usage non fournies ou incomplètes pour le graphique.");
            if (tokenChart) tokenChart.destroy();
            return;
        }

        const data = {
            labels: ['Prompt Tokens', 'Completion Tokens', 'Total Tokens'],
            datasets: [{
                label: `Coût en Tokens (${modelName})`,
                data: [
                    usageData.prompt_tokens, 
                    usageData.completion_tokens, 
                    usageData.total_tokens
                ],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.6)', // Rouge pour Prompt
                    'rgba(54, 162, 235, 0.6)',  // Bleu pour Completion
                    'rgba(75, 192, 192, 0.6)'  // Cyan pour Total
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(75, 192, 192, 1)'
                ],
                borderWidth: 1
            }]
        };

        const config = {
            type: 'bar',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Nombre de Tokens'
                        }
                    }
                },
                plugins: {
                    title: {
                        display: true,
                        text: `Analyse des Tokens pour ${modelName}`
                    }
                }
            }
        };

        // Détruit l'ancienne instance du graphique avant d'en créer une nouvelle (Rigoureux)
        if (tokenChart) {
            tokenChart.destroy();
        }
        
        tokenChart = new Chart(chartContext, config);
    }
    /**
     * 3. 🚀 Fonction Générique pour les Requêtes Synchrones (Agile)
     * @param {string} endpoint - URL de l'endpoint à appeler.
     * @param {string} prompt - La requête utilisateur.
     */
    async function handleSyncRequest(endpoint, prompt) {
        setUIState(true);
        syncOutput.textContent = `⏳ En attente de la réponse synchrone (${endpoint})...`;
        streamOutput.textContent = "Nettoyé pour la requête synchrone.";
        
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt }),
            });

            if (!response.ok) {
                // Affiche le statut HTTP pour un debug rigoureux
                throw new Error(`Erreur HTTP: ${response.status} (${endpoint})`);
            }

            const data = await response.json();
            // Affichage formaté du JSON
            syncOutput.textContent = JSON.stringify(data, null, 2); 
            
        } catch (error) {
            console.error("Erreur Synchrone:", error);
            syncOutput.textContent = `❌ Erreur: ${error.message}. Vérifiez la console du serveur Node.js.`;
        } finally {
            setUIState(false);
        }
    }


    // --- Logique des boutons existants (Mise à jour pour utiliser handleSyncRequest) ---
    
    // 3.1. Bouton Synchrone Groq SDK (llama-3.1-8b-instant)
    syncButton.addEventListener('click', () => {
        const prompt = promptInput.value.trim();
        if (prompt) {
            handleSyncRequest('/api/chat/sync', prompt);
        } else {
            alert("Veuillez entrer une requête.");
        }
    });

    // 3.2. Bouton Grok-4 (x.ai) - NOUVEAU
    grokButton.addEventListener('click', () => {
        const prompt = promptInput.value.trim();
        if (prompt) {
            // Appel au nouvel endpoint
            handleSyncRequest('/api/grok-4/sync', prompt);
        } else {
            alert("Veuillez entrer une requête.");
        }
    });

/**
     * 4. 🚀 Fonction Générique pour les Requêtes Synchrones (MISE À JOUR)
     */
    async function handleSyncRequest(endpoint, prompt) {
        setUIState(true);
        syncOutput.textContent = `⏳ En attente de la réponse synchrone (${endpoint})...`;
        streamOutput.textContent = "Nettoyé pour la requête synchrone.";
        
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt }),
            });

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status} (${endpoint})`);
            }

            const data = await response.json();
            
            // --- NOUVELLE LOGIQUE AGILE ---
            // 1. Afficher la réponse JSON
            syncOutput.textContent = JSON.stringify(data, null, 2); 
            
            // 2. Mettre à jour le graphique
            updateTokenChart(data.usage, data.model_used || 'Modèle Inconnu');
            // -----------------------------
            
        } catch (error) {
            console.error("Erreur Synchrone:", error);
            syncOutput.textContent = `❌ Erreur: ${error.message}. Vérifiez la console du serveur Node.js et la clé API.`;
        } finally {
            setUIState(false);
        }
    }
    // --- 4. ⚡ Appel Streaming : /api/chat/stream (Reste inchangé) ---
    streamButton.addEventListener('click', () => {
        const prompt = promptInput.value.trim();
        if (!prompt) {
            alert("Veuillez entrer une requête.");
            return;
        }
        
        setUIState(true);
        syncOutput.textContent = "Nettoyé pour la requête streaming.";
        streamOutput.textContent = ""; 

        streamResponseWithFetch(prompt);
    });
    grokButton.addEventListener('click', () => {
        const prompt = promptInput.value.trim();
        if (prompt) {
            handleSyncRequest('/api/grok-4/sync', prompt);
        } else {
            alert("Veuillez entrer une requête.");
        }
    });
    // ... La fonction streamResponseWithFetch reste la même ...
    async function streamResponseWithFetch(prompt) {
        try {
            const response = await fetch('/api/chat/stream', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt }),
            });

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) {
                    break;
                }

                buffer += decoder.decode(value, { stream: true });
                
                let eventEnd;
                while ((eventEnd = buffer.indexOf('\n\n')) !== -1) {
                    const event = buffer.substring(0, eventEnd).trim();
                    buffer = buffer.substring(eventEnd + 2); 
                    
                    if (event.startsWith('data:')) {
                        const jsonString = event.substring(5).trim();
                        
                        if (jsonString === '[DONE]') {
                            console.log("Flux terminé.");
                            setUIState(false);
                            return;
                        }
                        
                        try {
                            const data = JSON.parse(jsonString);
                            if (data.text) {
                                streamOutput.textContent += data.text;
                            } else if (data.error) {
                                streamOutput.textContent += `\n❌ ERREUR DE FLUX: ${data.error}`;
                            }
                        } catch (e) {
                            console.error("Erreur de parsing JSON dans le flux:", e, "Chaîne:", jsonString);
                        }
                    }
                }
            }

        } catch (error) {
            console.error("Erreur Streaming (Fetch):", error);
            streamOutput.textContent += `\n❌ Échec de la connexion au flux: ${error.message}`;
            setUIState(false);
        }
    }
});