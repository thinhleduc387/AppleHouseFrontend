import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

const VoiceSearchDialog = ({ open, onClose, onResult }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [waveform, setWaveform] = useState(new Array(16).fill(18));
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaStreamRef = useRef(null);
  const recorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!open) {
      cleanup();
      return;
    }
    startRecording();
    return () => {
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const cleanup = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
    setIsProcessing(false);
    setWaveform(new Array(16).fill(18));
  };

  const handleResult = (transcript) => {
    if (onResult) onResult(transcript);
    cleanup();
    onClose?.();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm",
      });
      recorderRef.current = mediaRecorder;

      const chunks = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        setIsRecording(false);
        setIsProcessing(true);
        const blob = new Blob(chunks, { type: "audio/webm" });

        try {
          // Gửi FormData trực tiếp đến backend
          const formData = new FormData();
          formData.append("file", blob, "recording.webm");

          const { searchByVoice } = await import("../config/api");
          const response = await searchByVoice(formData);

          const transcript = response.metadata?.transcript || "";
          handleResult(transcript);
        } catch (err) {
          toast.error(err.message || "Không nhận diện được giọng nói");
          cleanup();
          onClose?.();
        }
      };

      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      audioContextRef.current = audioContext;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateWaveform = () => {
        analyser.getByteFrequencyData(dataArray);
        const bars = Array.from(dataArray)
          .slice(0, 16)
          .map((v) => Math.max(10, (v / 255) * 70));
        setWaveform(bars);
        rafRef.current = requestAnimationFrame(updateWaveform);
      };
      updateWaveform();

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      toast.error("Không thể truy cập micro");
      cleanup();
      onClose?.();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-6">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Đang lắng nghe...
            </p>
            <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              Nói từ khóa cần tìm
            </p>
          </div>
          <span
            className={`w-3 h-3 rounded-full ${
              isRecording ? "bg-red-500 animate-pulse" : "bg-gray-400"
            }`}
          />
        </div>
        <div className="flex items-end gap-1 h-24 mb-4">
          {isProcessing ? (
            <div className="flex items-center justify-center w-full text-sm text-gray-600 dark:text-gray-300">
              Đang xử lý...
            </div>
          ) : (
            waveform.map((h, idx) => (
              <div
                key={idx}
                className="flex-1 rounded-full bg-gradient-to-t from-blue-600 via-indigo-500 to-sky-400"
                style={{ height: `${h}px` }}
              />
            ))
          )}
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              if (isRecording) {
                recorderRef.current?.stop();
              }
            }}
            disabled={!isRecording}
            className={`px-4 py-2 rounded-md text-white transition-colors ${
              isRecording
                ? "bg-red-500 hover:bg-red-600"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Dừng
          </button>
          <button
            type="button"
            onClick={() => {
              cleanup();
              onClose?.();
            }}
            className="px-4 py-2 rounded-md bg-gray-100 text-gray-800 hover:bg-gray-200"
          >
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceSearchDialog;
