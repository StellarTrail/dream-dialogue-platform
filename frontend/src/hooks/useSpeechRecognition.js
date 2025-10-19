import { useState, useCallback, useEffect } from 'react';
import { speechRecognition } from '../services/speech';

export const useSpeechRecognition = (options = {}) => {
    const [transcript, setTranscript] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [error, setError] = useState(null);

    const startListening = useCallback(async () => {
        try {
            setError(null);
            setIsListening(true);
            
            if (options.onListeningStart) {
                options.onListeningStart();
            }

            const result = await speechRecognition.startListening();
            setTranscript(result);
            
            if (options.onResult) {
                options.onResult(result);
            }
            
            return result;
        } catch (err) {
            setError(err.message);
            if (options.onError) {
                options.onError(err);
            }
        } finally {
            setIsListening(false);
        }
    }, [options]);

    const stopListening = useCallback(() => {
        speechRecognition.stopListening();
        setIsListening(false);
    }, []);

    useEffect(() => {
        return () => {
            stopListening();
        };
    }, [stopListening]);

    return {
        transcript,
        isListening,
        error,
        startListening,
        stopListening,
        setTranscript
    };
};

export default useSpeechRecognition;