import { Stroke } from '../types';
import { BackgroundTheme } from '../constants';
import { renderStroke } from '../components/renderStroke';

/**
 * Exports the canvas as a crisp 2x resolution PNG file.
 */
export const exportToPNG = (
  strokes: Stroke[],
  dimensions: { width: number; height: number },
  paperStyle: string,
  background: BackgroundTheme
) => {
  const { width, height } = dimensions;
  
  // Create an offscreen double-resolution canvas for super crisp prints
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Scale all rendering operations to 2x
  ctx.scale(2, 2);

  // 1. Draw Paper background
  ctx.fillStyle = background.bgColor;
  ctx.fillRect(0, 0, width, height);

  // Draw paper grid lines if any
  if (paperStyle !== 'blank') {
    ctx.strokeStyle = background.gridColor;
    ctx.fillStyle = background.gridColor;
    ctx.lineWidth = 1;
    const spacing = 28;

    if (paperStyle === 'grid') {
      ctx.beginPath();
      for (let x = spacing; x < width; x += spacing) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = spacing; y < height; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    } else if (paperStyle === 'dots') {
      for (let x = spacing; x < width; x += spacing) {
        for (let y = spacing; y < height; y += spacing) {
          ctx.beginPath();
          ctx.arc(x, y, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (paperStyle === 'ruled') {
      ctx.beginPath();
      for (let y = spacing * 2; y < height; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      if (!background.isDark) {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)'; // pink red
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(70, 0);
        ctx.lineTo(70, height);
        ctx.stroke();
      }
    }
  }

  // 2. Render all strokes onto high-resolution template
  const xCenter = width / 2;
  const yCenter = height / 2;
  strokes.forEach((stroke) => {
    renderStroke(ctx, stroke, xCenter, yCenter);
  });

  // 3. Initiate browser file download
  try {
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `sketchpad_${Date.now()}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error('PNG export failed:', err);
  }
};

/**
 * Copies the current drawing to the system clipboard as a PNG image.
 */
export const copyCanvasToClipboard = async (
  strokes: Stroke[],
  dimensions: { width: number; height: number },
  paperStyle: string,
  background: BackgroundTheme
): Promise<boolean> => {
  const { width, height } = dimensions;
  
  // Create solid temporary canvas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Solid background
  ctx.fillStyle = background.bgColor;
  ctx.fillRect(0, 0, width, height);

  // Render strokes
  const xCenter = width / 2;
  const yCenter = height / 2;
  strokes.forEach((stroke) => {
    renderStroke(ctx, stroke, xCenter, yCenter);
  });

  return new Promise((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      try {
        const item = new ClipboardItem({ 'image/png': blob });
        await navigator.clipboard.write([item]);
        resolve(true);
      } catch (err) {
        console.error('Clipboard write failed:', err);
        resolve(false);
      }
    }, 'image/png');
  });
};

/**
 * Converts all structured strokes to a standard high-quality XML SVG string,
 * incorporating both background sheets and symmetry multipliers.
 */
export const exportToSVG = (
  strokes: Stroke[],
  dimensions: { width: number; height: number },
  paperStyle: string,
  background: BackgroundTheme
) => {
  const { width, height } = dimensions;
  const xCenter = width / 2;
  const yCenter = height / 2;

  let svgContent = `<?xml version="1.0" encoding="utf-8"?>
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <!-- Background Sheet -->
  <rect width="100%" height="100%" fill="${background.bgColor}" />
`;

  // Draw paper grids
  if (paperStyle !== 'blank') {
    const spacing = 28;
    svgContent += '  <!-- Paper Grid Overlay -->\n  <g stroke="' + background.gridColor + '" stroke-width="1">\n';
    
    if (paperStyle === 'grid') {
      for (let x = spacing; x < width; x += spacing) {
        svgContent += `    <line x1="${x}" y1="0" x2="${x}" y2="${height}" />\n`;
      }
      for (let y = spacing; y < height; y += spacing) {
        svgContent += `    <line x1="0" y1="${y}" x2="${width}" y2="${y}" />\n`;
      }
    } else if (paperStyle === 'dots') {
      for (let x = spacing; x < width; x += spacing) {
        for (let y = spacing; y < height; y += spacing) {
          svgContent += `    <circle cx="${x}" cy="${y}" r="1" fill="${background.gridColor}" stroke="none" />\n`;
        }
      }
    } else if (paperStyle === 'ruled') {
      for (let y = spacing * 2; y < height; y += spacing) {
        svgContent += `    <line x1="0" y1="${y}" x2="${width}" y2="${y}" />\n`;
      }
      if (!background.isDark) {
        svgContent += `    <line x1="70" y1="0" x2="70" y2="${height}" stroke="rgba(239, 68, 68, 0.35)" stroke-width="1.5" />\n`;
      }
    }
    svgContent += '  </g>\n';
  }

  svgContent += '  <!-- Sketches and Vector Paths -->\n';

  // Helper to generate coordinates string for a series of relative points
  const pointsToSVGPath = (points: { x: number; y: number }[]) => {
    if (points.length < 2) return '';
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length - 1; i++) {
      const xc = (points[i].x + points[i + 1].x) / 2;
      const yc = (points[i].y + points[i + 1].y) / 2;
      d += ` Q ${points[i].x} ${points[i].y}, ${xc} ${yc}`;
    }
    d += ` L ${points[points.length - 1].x} ${points[points.length - 1].y}`;
    return d;
  };

  // Process all vector paths relative to central origin
  strokes.forEach((stroke) => {
    const { points, color, size, opacity, tool, symmetry, shape } = stroke;
    if (points.length === 0) return;

    // We can define a helper SVG render block for a given transformation context
    const getSVGForTransformation = (transformStr?: string) => {
      let g = transformStr ? `  <g transform="${transformStr}">\n` : '  <g>\n';

      const strokeColor = tool === 'eraser' ? background.bgColor : color;

      if (shape === 'circle') {
        const p1 = points[0];
        const p2 = points[points.length - 1];
        const rx1 = p1.x - xCenter;
        const ry1 = p1.y - yCenter;
        const rx2 = p2.x - xCenter;
        const ry2 = p2.y - yCenter;
        const cx = (rx1 + rx2) / 2;
        const cy = (ry1 + ry2) / 2;
        const radius = Math.hypot(rx2 - rx1, ry2 - ry1) / 2;

        if (tool === 'rainbow') {
          const segmentCount = 36;
          for (let j = 0; j < segmentCount; j++) {
            const angle1 = (j / segmentCount) * 2 * Math.PI;
            const angle2 = ((j + 1) / segmentCount) * 2 * Math.PI;
            const hue = (j * (360 / segmentCount)) % 360;
            const segColor = `hsla(${hue}, 95%, 60%, ${opacity})`;
            const x1 = cx + radius * Math.cos(angle1);
            const y1 = cy + radius * Math.sin(angle1);
            const x2 = cx + radius * Math.cos(angle2);
            const y2 = cy + radius * Math.sin(angle2);
            g += `    <path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius.toFixed(1)} ${radius.toFixed(1)} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${segColor}" stroke-width="${size}" />\n`;
          }
        } else if (tool === 'spray') {
          const perimeter = 2 * Math.PI * radius;
          const dotCount = Math.max(10, Math.floor(perimeter / 5));
          const seed = Math.abs(Math.sin(cx * 12.9898 + cy * 78.233) * 43758.5453) % 1;
          g += `    <g fill="${color}" opacity="${opacity}">\n`;
          for (let j = 0; j < dotCount; j++) {
            const angle = (j / dotCount) * 2 * Math.PI + seed;
            const scatter = (Math.sin(j * 9.1 + seed * 12.3) * (size / 4));
            const r = radius + scatter;
            const dotX = cx + Math.cos(angle) * r;
            const dotY = cy + Math.sin(angle) * r;
            const dotR = 0.6 + (j % 2) * 0.4;
            g += `      <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="${dotR.toFixed(1)}" />\n`;
          }
          g += '    </g>\n';
        } else if (tool === 'calligraphy') {
          const step = Math.max(0.1, 8 / radius);
          g += `    <g fill="${color}" opacity="${opacity}">\n`;
          for (let angle = 0; angle < Math.PI * 2; angle += step) {
            const px = cx + Math.cos(angle) * radius;
            const py = cy + Math.sin(angle) * radius;
            g += `      <rect x="-${(size / 2).toFixed(1)}" y="-1.5" width="${size}" height="3" transform="translate(${(px).toFixed(1)}, ${(py).toFixed(1)}) rotate(45)" />\n`;
          }
          g += '    </g>\n';
        } else if (tool === 'neon') {
          g += `    <!-- Glow Layer -->\n`;
          g += `    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${radius.toFixed(1)}" fill="none" stroke="${strokeColor}" stroke-width="${size * 1.2}" opacity="${opacity}" style="filter: drop-shadow(0 0 ${(size * 0.3).toFixed(1)}px ${strokeColor});" />\n`;
          g += `    <!-- Inner Tube Core -->\n`;
          g += `    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${radius.toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="${(size * 0.35 + 1.2).toFixed(1)}" opacity="1" />\n`;
        } else if (tool === 'highlighter') {
          g += `    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${radius.toFixed(1)}" fill="none" stroke="${strokeColor}" stroke-width="${size * 1.6}" stroke-linecap="square" opacity="${opacity * 0.45}" style="mix-blend-mode: multiply;" />\n`;
        } else {
          g += `    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${radius.toFixed(1)}" fill="none" stroke="${strokeColor}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}" />\n`;
        }
      } else if (shape === 'rectangle') {
        const p1 = points[0];
        const p2 = points[points.length - 1];
        const rx1 = p1.x - xCenter;
        const ry1 = p1.y - yCenter;
        const rx2 = p2.x - xCenter;
        const ry2 = p2.y - yCenter;

        const left = Math.min(rx1, rx2);
        const top = Math.min(ry1, ry2);
        const w = Math.abs(rx2 - rx1);
        const h = Math.abs(ry2 - ry1);

        if (tool === 'rainbow') {
          const perimeter = 2 * (w + h);
          if (perimeter > 0) {
            const segmentCount = 36;
            for (let j = 0; j < segmentCount; j++) {
              const hue = (j * (360 / segmentCount)) % 360;
              const segColor = `hsla(${hue}, 95%, 60%, ${opacity})`;
              const dist1 = (j / segmentCount) * perimeter;
              const dist2 = ((j + 1) / segmentCount) * perimeter;
              
              const getPt = (dist: number) => {
                if (dist < w) return { x: left + dist, y: top };
                if (dist < w + h) return { x: left + w, y: top + (dist - w) };
                if (dist < 2 * w + h) return { x: left + w - (dist - (w + h)), y: top + h };
                return { x: left, y: top + h - (dist - (2 * w + h)) };
              };
              
              const pt1 = getPt(dist1);
              const pt2 = getPt(dist2);
              g += `    <line x1="${pt1.x.toFixed(1)}" y1="${pt1.y.toFixed(1)}" x2="${pt2.x.toFixed(1)}" y2="${pt2.y.toFixed(1)}" stroke="${segColor}" stroke-width="${size}" />\n`;
            }
          }
        } else if (tool === 'spray') {
          const perimeter = 2 * (w + h);
          if (perimeter > 0) {
            const dotCount = Math.max(10, Math.floor(perimeter / 5));
            const seed = Math.abs(Math.sin(left * 12.9898 + top * 78.233) * 43758.5453) % 1;
            g += `    <g fill="${color}" opacity="${opacity}">\n`;
            for (let j = 0; j < dotCount; j++) {
              const dist = (j / dotCount) * perimeter;
              let dx = left;
              let dy = top;
              if (dist < w) {
                dx = left + dist;
                dy = top;
              } else if (dist < w + h) {
                dx = left + w;
                dy = top + (dist - w);
              } else if (dist < 2 * w + h) {
                dx = left + w - (dist - (w + h));
                dy = top + h;
              } else {
                dx = left;
                dy = top + h - (dist - (2 * w + h));
              }
              const scatterOffset = (Math.sin(j * 9.1 + seed * 12.3) * (size / 4));
              const scatterX = scatterOffset * (dist < w || (dist >= w + h && dist < 2 * w + h) ? 0 : 1);
              const scatterY = scatterOffset * (dist < w || (dist >= w + h && dist < 2 * w + h) ? 1 : 0);
              const dotR = 0.6 + (j % 2) * 0.4;
              g += `      <circle cx="${(dx + scatterX).toFixed(1)}" cy="${(dy + scatterY).toFixed(1)}" r="${dotR.toFixed(1)}" />\n`;
            }
            g += '    </g>\n';
          }
        } else if (tool === 'calligraphy') {
          const perimeter = 2 * (w + h);
          if (perimeter > 0) {
            const step = Math.max(2, perimeter / 100);
            g += `    <g fill="${color}" opacity="${opacity}">\n`;
            for (let dist = 0; dist < perimeter; dist += step) {
              let dx = left;
              let dy = top;
              if (dist < w) {
                dx = left + dist;
                dy = top;
              } else if (dist < w + h) {
                dx = left + w;
                dy = top + (dist - w);
              } else if (dist < 2 * w + h) {
                dx = left + w - (dist - (w + h));
                dy = top + h;
              } else {
                dx = left;
                dy = top + h - (dist - (2 * w + h));
              }
              g += `      <rect x="-${(size / 2).toFixed(1)}" y="-1.5" width="${size}" height="3" transform="translate(${(dx).toFixed(1)}, ${(dy).toFixed(1)}) rotate(45)" />\n`;
            }
            g += '    </g>\n';
          }
        } else if (tool === 'neon') {
          g += `    <!-- Glow Layer -->\n`;
          g += `    <rect x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="none" stroke="${strokeColor}" stroke-width="${size * 1.2}" opacity="${opacity}" style="filter: drop-shadow(0 0 ${(size * 0.3).toFixed(1)}px ${strokeColor});" />\n`;
          g += `    <!-- Inner Tube Core -->\n`;
          g += `    <rect x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="${(size * 0.35 + 1.2).toFixed(1)}" opacity="1" />\n`;
        } else if (tool === 'highlighter') {
          g += `    <rect x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="none" stroke="${strokeColor}" stroke-width="${size * 1.6}" stroke-linecap="square" opacity="${opacity * 0.45}" style="mix-blend-mode: multiply;" />\n`;
        } else {
          g += `    <rect x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="none" stroke="${strokeColor}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}" />\n`;
        }
      } else if (tool === 'eraser') {
        // Eraser SVG path
        const d = pointsToSVGPath(points.map(p => ({ x: p.x - xCenter, y: p.y - yCenter })));
        g += `    <path d="${d}" fill="none" stroke="${background.bgColor}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round" />\n`;
      } else if (tool === 'rainbow') {
        // Shifting hues for each line segment
        for (let i = 0; i < points.length - 1; i++) {
          const p1 = points[i];
          const p2 = points[i + 1];
          const hue = (i * 6) % 360;
          const segmentColor = `hsla(${hue}, 95%, 60%, ${opacity})`;
          g += `    <line x1="${p1.x - xCenter}" y1="${p1.y - yCenter}" x2="${p2.x - xCenter}" y2="${p2.y - yCenter}" stroke="${segmentColor}" stroke-width="${size}" stroke-linecap="round" />\n`;
        }
      } else if (tool === 'spray') {
        // Render deterministically spaced small circle dots
        g += `    <g fill="${color}" opacity="${opacity}">\n`;
        points.forEach((p) => {
          const rx = p.x - xCenter;
          const ry = p.y - yCenter;
          const seed = Math.abs(Math.sin(rx * 12.9898 + ry * 78.233) * 43758.5453) % 1;
          const density = Math.min(25, Math.floor(size * 1.2));
          for (let j = 0; j < density; j++) {
            const dotAngle = (j * 137.5 + seed * 360) * (Math.PI / 180);
            const dotRadius = Math.sqrt(j / density) * (size / 1.7);
            const dotX = rx + Math.cos(dotAngle) * dotRadius;
            const dotY = ry + Math.sin(dotAngle) * dotRadius;
            const r = 0.6 + (j % 2) * 0.4;
            g += `      <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="${r.toFixed(1)}" />\n`;
          }
        });
        g += '    </g>\n';
      } else if (tool === 'calligraphy') {
        // Chisel rectangles
        g += `    <g fill="${color}" opacity="${opacity}">\n`;
        points.forEach((p) => {
          const rx = p.x - xCenter;
          const ry = p.y - yCenter;
          // Rotate 45deg around relative point
          g += `      <rect x="-${(size / 2).toFixed(1)}" y="-1.5" width="${size}" height="3" transform="translate(${(rx).toFixed(1)}, ${(ry).toFixed(1)}) rotate(45)" />\n`;
        });
        g += '    </g>\n';
      } else if (tool === 'highlighter') {
        const d = pointsToSVGPath(points.map(p => ({ x: p.x - xCenter, y: p.y - yCenter })));
        g += `    <path d="${d}" fill="none" stroke="${color}" stroke-width="${size * 1.6}" stroke-linecap="square" opacity="${opacity * 0.45}" style="mix-blend-mode: multiply;" />\n`;
      } else if (tool === 'neon') {
        // Neon has a backing blur and a sharp white core path
        const d = pointsToSVGPath(points.map(p => ({ x: p.x - xCenter, y: p.y - yCenter })));
        g += `    <!-- Glow Layer -->\n`;
        g += `    <path d="${d}" fill="none" stroke="${color}" stroke-width="${size * 1.2}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}" style="filter: drop-shadow(0 0 ${(size * 0.3).toFixed(1)}px ${color});" />\n`;
        g += `    <!-- Inner Tube Core -->\n`;
        g += `    <path d="${d}" fill="none" stroke="#ffffff" stroke-width="${(size * 0.35 + 1.2).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="1" />\n`;
      } else {
        // standard Pen
        const d = pointsToSVGPath(points.map(p => ({ x: p.x - xCenter, y: p.y - yCenter })));
        g += `    <path d="${d}" fill="none" stroke="${color}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}" />\n`;
      }

      g += '  </g>\n';
      return g;
    };

    // Construct symmetry wrapper in SVG using transform strings
    // Set local coordinate space translated by (xCenter, yCenter)
    svgContent += `  <g transform="translate(${xCenter}, ${yCenter})">\n`;

    if (symmetry === 'none') {
      svgContent += getSVGForTransformation();
    } else if (symmetry === 'horizontal') {
      svgContent += getSVGForTransformation();
      svgContent += getSVGForTransformation('scale(-1, 1)');
    } else if (symmetry === 'vertical') {
      svgContent += getSVGForTransformation();
      svgContent += getSVGForTransformation('scale(1, -1)');
    } else if (symmetry === 'radial-4') {
      for (let i = 0; i < 4; i++) {
        svgContent += getSVGForTransformation(`rotate(${i * 90})`);
      }
    } else if (symmetry === 'radial-8') {
      for (let i = 0; i < 8; i++) {
        const rot = i * 45;
        const scale = i % 2 === 1 ? ' scale(-1, 1)' : '';
        svgContent += getSVGForTransformation(`rotate(${rot})${scale}`);
      }
    }

    svgContent += '  </g>\n';
  });

  svgContent += '</svg>';

  // Save the constructed SVG markup
  try {
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `sketchpad_${Date.now()}.svg`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Vector SVG export failed:', err);
  }
};
