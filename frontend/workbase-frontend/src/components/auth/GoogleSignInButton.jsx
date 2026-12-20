import { useEffect, useRef, useState } from "react";

let googleScriptPromise;

function loadGoogleIdentityServices() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.id) resolve();
      else reject(new Error("Google Sign-In could not be loaded."));
    };
    script.onerror = () => {
      googleScriptPromise = undefined;
      reject(new Error("Google Sign-In could not be loaded. Check your connection."));
    };
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export function GoogleSignInButton({ mode = "signin", onCredential }) {
  const buttonRef = useRef(null);
  const submittingRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  useEffect(() => {
    if (!clientId) return undefined;

    let active = true;
    let resizeObserver;

    const renderButton = () => {
      if (!active || !buttonRef.current || !window.google?.accounts?.id) return;
      buttonRef.current.replaceChildren();
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        shape: "pill",
        text: mode === "signup" ? "signup_with" : "signin_with",
        logo_alignment: "left",
        width: Math.min(Math.floor(buttonRef.current.clientWidth), 400),
      });
    };

    loadGoogleIdentityServices()
      .then(() => {
        if (!active || !buttonRef.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (submittingRef.current) return;
            if (!response.credential) {
              setError("Google did not return a sign-in credential. Please try again.");
              return;
            }

            setError("");
            submittingRef.current = true;
            setLoading(true);
            try {
              await onCredential(response.credential);
            } catch (err) {
              setError(err.message || "Google Sign-In failed. Please try again.");
            } finally {
              submittingRef.current = false;
              setLoading(false);
            }
          },
        });
        renderButton();

        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(renderButton);
          resizeObserver.observe(buttonRef.current);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
      resizeObserver?.disconnect();
    };
  }, [clientId, mode, onCredential]);

  return (
    <div className="mt-5">
      <div className="mb-4 flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-ink-soft">
        <span className="h-px flex-1 bg-line" />
        or continue with
        <span className="h-px flex-1 bg-line" />
      </div>
      {clientId ? (
        <div
          ref={buttonRef}
          className="min-h-10 w-full overflow-hidden rounded-full bg-white"
          aria-label="Continue with Google"
        />
      ) : (
        <p className="rounded-xl border border-line bg-surface-muted px-3 py-2.5 text-center text-sm text-ink-soft" role="status">
          Google Sign-In is not configured. Set VITE_GOOGLE_CLIENT_ID to enable it.
        </p>
      )}
      {loading && (
        <p className="mt-2 text-center text-sm text-ink-soft" role="status">
          Signing in with Google…
        </p>
      )}
      {error && (
        <p className="mt-2 text-center text-sm text-rose-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
