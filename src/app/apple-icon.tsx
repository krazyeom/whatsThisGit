import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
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
          borderRadius: "36px",
          border: "8px solid #10B981",
        }}
      >
        <span
          style={{
            color: "#10B981",
            fontSize: "108px",
            fontWeight: 900,
            fontFamily: "sans-serif",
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
