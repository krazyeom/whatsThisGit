import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#090a0c",
          borderRadius: "8px",
          border: "2px solid #10B981",
          boxShadow: "0 2px 8px rgba(16, 185, 129, 0.25)",
        }}
      >
        <span
          style={{
            color: "#10B981",
            fontSize: "20px",
            fontWeight: 900,
            fontFamily: "sans-serif",
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          W
        </span>
      </div>
    ),
    {
      ...size,
    }
  );
}
