
import { useEffect, useRef } from "react";
import "./SplashScreen.css";

export default function SplashScreen({ onComplete }) {
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onCompleteRef.current?.();
    }, 3000); // 3 seconds

    return () => clearTimeout(timer);
  }, []);

  return (
    <iframe
      src="/berry-intro.html"
      title="8Berries 2.0 Opening Animation"
      className="berry-intro-frame"
    />
  );
}
