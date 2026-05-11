"use client";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({ label, error, style, ...props }: InputProps) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          display: "block", color: "#b5bac1", fontSize: 12, fontWeight: 700,
          textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8,
        }}>
          {label}
          {props.required && <span style={{ color: "#f23f43", marginLeft: 4 }}>*</span>}
        </label>
      )}
      <input
        {...props}
        style={{
          width: "100%", padding: "10px 12px", background: "#1e1f22",
          border: `1px solid ${error ? "#f23f43" : "#1e1f22"}`,
          borderRadius: 4, color: "#dcddde", fontSize: 16, outline: "none",
          transition: "border-color 0.15s",
          ...style,
        }}
        onFocus={e => { e.target.style.borderColor = error ? "#f23f43" : "#5865f2"; props.onFocus?.(e); }}
        onBlur={e => { e.target.style.borderColor = error ? "#f23f43" : "#1e1f22"; props.onBlur?.(e); }}
      />
      {error && <p style={{ color: "#f23f43", fontSize: 12, marginTop: 4 }}>{error}</p>}
    </div>
  );
}
