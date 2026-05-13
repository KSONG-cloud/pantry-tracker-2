// React
import { useState } from 'react';

// Styles
import '../../styles/recipe_hub/import_modal.css';

// API
import { saveRecipeFromUrl } from '../../api/recipe.api';

function ImportModal({ onClose }: { onClose: () => void }) {
    const [url, setUrl] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const handleImport = async (e: { preventDefault: () => void }) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage('');

        try {
            // This is your Express endpoint!
            const response = await saveRecipeFromUrl(url);

            if (response) {
                setMessage('✅ Recipe saved successfully!');
                setUrl('');
                // You would typically trigger a refetch of 'savedRecipes' here
            } else {
                setMessage(`❌ Error: Failed to save recipe to the server.`);
            }
        } catch (error) {
            setMessage('❌ Failed to connect to the server.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="import-modal">
            <div className="import-modal-overlay">
                <div className="import-modal-content">
                    <div className="import-modal-header">
                        <h2 className="import-modal-title">Import Recipe</h2>
                        <button
                            onClick={onClose}
                            className="import-modal-close-button"
                        >
                            ✕
                        </button>
                    </div>

                    <form onSubmit={handleImport} className="import-modal-form">
                        <input
                            type="url"
                            required
                            placeholder="https://www.foodnetwork.com/..."
                            className="import-modal-input-field"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                        />

                        {message && (
                            <p className="import-modal-status-message">
                                {message}
                            </p>
                        )}

                        <div className="import-modal-actions">
                            <button
                                type="button"
                                onClick={onClose}
                                className="import-modal-cancel-button"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="import-modal-save-button"
                            >
                                {isSubmitting ? 'Importing...' : 'Save Recipe'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export { ImportModal };
