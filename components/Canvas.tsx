"use client";

import { useEffect, useRef, useState } from "react";
import { fabric } from "fabric";
import ColorThief from "colorthief";

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fabricInstance = useRef<fabric.Canvas | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [colors, setColors] = useState<string[]>([]);

  
  //Initialize Fabric Canva
  
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      backgroundColor: "#f3f3f3",
      selection: true,
    });

    fabricInstance.current = canvas;
    canvas.setWidth(900);
    canvas.setHeight(500);

    return () => canvas.dispose();
  }, []);

  
  //  Extract Colors using ColorThief
  
  const extractColors = async (imgEl: HTMLImageElement): Promise<string[]> => {
    return new Promise((resolve) => {
      const ct = new ColorThief();

      // WAIT UNTIL IMAGE IS LOADED
      if (imgEl.complete) {
        const palette = ct.getPalette(imgEl, 10); // get top 10 colors
        resolve(palette.map(([r, g, b]) => `rgb(${r}, ${g}, ${b})`));
      } else {
        imgEl.onload = () => {
          const palette = ct.getPalette(imgEl, 10);
          resolve(palette.map(([r, g, b]) => `rgb(${r}, ${g}, ${b})`));
        };
      }
    });
  };

  
  // Handle Image Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);

    fabric.Image.fromURL(url, async (img) => {
      if (!img) return;

      const canvas = fabricInstance.current;
      if (!canvas) return;

      const scale = Math.min(800 / (img.width || 1), 400 / (img.height || 1), 1);
      img.scale(scale);

      img.set({
        left: 50,
        top: 50,
        selectable: true,
      });

      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.renderAll();

      const htmlImg = img.getElement() as HTMLImageElement;

      const palette = await extractColors(htmlImg);
      setColors(palette);
      console.log("Extracted colors:", palette);
setColors(palette);

    });
  };

  //  Delete object + palette + file name
  
  const deleteSelected = () => {
    const canvas = fabricInstance.current;
    if (!canvas) return;

    const active = canvas.getActiveObject();
    if (!active) return;

    canvas.remove(active);
    canvas.discardActiveObject();
    canvas.renderAll();

    setColors([]);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ---------------------------------------------------------------
  //  UI
  // ---------------------------------------------------------------
  return (
    <div style={{ padding: 10 }}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
      />

      <button
        style={{
          marginLeft: 10,
          padding: "6px 12px",
          cursor: "pointer",
          background: "#ff4d4d",
          color: "#fff",
          border: "none",
          borderRadius: 4,
        }}
        onClick={deleteSelected}
      >
        Delete
      </button>

      {/* COLOR PALETTE */}
      <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
        {colors.map((c, i) => (
          <div
            key={i}
            style={{
              width: 40,
              height: 40,
              backgroundColor: c,
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          ></div>
        ))}
      </div>

      {/* CANVAS */}
      <div style={{ marginTop: 10 }}>
        <canvas ref={canvasRef}></canvas>
      </div>
    </div>
  );
}
