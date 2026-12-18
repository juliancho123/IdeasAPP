import { useEffect, useRef, useState } from 'react';
import './NotasApp.css';

const MENSAJES_ERROR = {
  'not-allowed': 'Permiso de micrófono denegado. Habilitalo en el navegador.',
  'service-not-allowed': 'Permiso de micrófono denegado. Habilitalo en el navegador.',
  'no-speech': 'No se detectó voz. Probá hablar más cerca del micrófono.',
  network: 'Se necesita conexión a internet para el dictado por voz.',
};

export default function GrabadorVoz({ onTextoDictado, onError, disabled = false }) {
  const [grabando, setGrabando] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  function toggleGrabacion() {
    if (grabando) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      onError?.(
        'Tu navegador no soporta dictado por voz. Probá usar Chrome o Edge.'
      );
      return;
    }

    onError?.('');

    const recognition = new SpeechRecognition();
    recognition.lang = 'es-AR';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let textoNuevo = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          textoNuevo += event.results[i][0].transcript;
        }
      }
      const limpio = textoNuevo.trim();
      if (limpio) {
        onTextoDictado(limpio);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'aborted') return;
      onError?.(
        MENSAJES_ERROR[event.error] || 'No se pudo usar el micrófono.'
      );
    };

    recognition.onend = () => {
      setGrabando(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
    setGrabando(true);
  }

  const etiqueta = grabando ? 'Detener dictado' : 'Dictar';

  return (
    <button
      type="button"
      className={`btn btn-icon ${grabando ? 'btn-mic--active' : ''}`}
      onClick={toggleGrabacion}
      disabled={disabled}
      aria-pressed={grabando}
      aria-label={etiqueta}
      title={etiqueta}
    >
      {grabando ? (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" x2="12" y1="19" y2="22" />
        </svg>
      )}
    </button>
  );
}