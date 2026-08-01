import { Stroke } from '../types';

/**
 * Renders a full stroke onto a 2D canvas context.
 * Performs coordinate shifting relative to the center for clean, mathematically sound symmetry.
 */
export const renderStroke = (
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  xCenter: number,
  yCenter: number
) => {
  const { points, color, size, opacity, tool, symmetry } = stroke;
  if (points.length === 0) return;

  ctx.save();
  
  // Shift canvas coordinate system to the center of the canvas!
  // This allows simple scale(-1, 1), scale(1, -1), or rotate(...) to mirror drawing instantly.
  ctx.translate(xCenter, yCenter);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Apply tool-specific paint configs
  if (tool === 'eraser') {
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = size;
    ctx.globalAlpha = 1;
  } else if (tool === 'highlighter') {
    ctx.strokeStyle = color;
    ctx.globalCompositeOperation = 'multiply'; // Standard overlay multiply
    ctx.lineWidth = size * 1.6;
    ctx.globalAlpha = opacity * 0.4;
    ctx.lineCap = 'square';
  } else if (tool === 'neon') {
    ctx.strokeStyle = color;
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineWidth = size;
    ctx.globalAlpha = opacity;
  } else if (tool === 'spray') {
    ctx.fillStyle = color;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = opacity;
  } else if (tool === 'calligraphy') {
    ctx.fillStyle = color;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = opacity;
  } else {
    // pen
    ctx.strokeStyle = color;
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineWidth = size;
    ctx.globalAlpha = opacity;
  }

  // Pressure-sensitivity helpers
  const getPressure = (p: any): number => {
    return p.pressure !== undefined ? p.pressure : 0.5;
  };

  // Determine if there is actual pressure variance along the stroke to trigger pressure sensitivity
  const isPressureSensitive = points.length > 1 && points.some(p => p.pressure !== undefined && p.pressure !== points[0].pressure);

  const getWidthAtPressure = (baseSize: number, pRatio: number) => {
    // Maps pressure ratio [0, 1] to a stroke width scaling [0.35, 1.65] of baseSize.
    // Perfectly maps 0.5 to exactly 1.0 (baseSize) for smooth mouse click backwards compatibility
    return baseSize * (0.35 + 1.3 * pRatio);
  };

  // Draw the core stroke relative to translated center
  const drawBaseSegment = () => {
    // If structured shape is specified, draw using perfect mathematical shapes
    if (stroke.shape === 'circle') {
      if (points.length < 2) return;
      const p1 = points[0];
      const p2 = points[points.length - 1];
      const rx1 = p1.x - xCenter;
      const ry1 = p1.y - yCenter;
      const rx2 = p2.x - xCenter;
      const ry2 = p2.y - yCenter;
      
      const cx = (rx1 + rx2) / 2;
      const cy = (ry1 + ry2) / 2;
      const radius = Math.hypot(rx2 - rx1, ry2 - ry1) / 2;

      if (tool === 'eraser') {
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else if (tool !== 'spray' && tool !== 'rainbow') {
        ctx.strokeStyle = color;
      }
      
      if (tool === 'spray') {
        ctx.fillStyle = color;
        const perimeter = 2 * Math.PI * radius;
        const dotCount = Math.max(10, Math.floor(perimeter / 5));
        const seed = Math.abs(Math.sin(cx * 12.9898 + cy * 78.233) * 43758.5453) % 1;
        for (let j = 0; j < dotCount; j++) {
          const angle = (j / dotCount) * 2 * Math.PI + seed;
          const scatter = (Math.sin(j * 9.1 + seed * 12.3) * (size / 4));
          const r = radius + scatter;
          const dotX = cx + Math.cos(angle) * r;
          const dotY = cy + Math.sin(angle) * r;
          ctx.beginPath();
          ctx.arc(dotX, dotY, Math.max(0.5, size / 15), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (tool === 'rainbow') {
        const segmentCount = 36;
        for (let j = 0; j < segmentCount; j++) {
          const angle1 = (j / segmentCount) * 2 * Math.PI;
          const angle2 = ((j + 1) / segmentCount) * 2 * Math.PI;
          const hue = (j * (360 / segmentCount)) % 360;
          ctx.strokeStyle = `hsla(${hue}, 95%, 60%, ${opacity})`;
          ctx.lineWidth = size;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, angle1, angle2);
          ctx.stroke();
        }
      } else if (tool === 'neon') {
        ctx.save();
        ctx.shadowBlur = size * 1.3;
        ctx.shadowColor = color;
        ctx.lineWidth = size * 1.2;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.lineWidth = size * 0.35 + 1.2;
        ctx.strokeStyle = '#ffffff';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (tool === 'calligraphy') {
        ctx.fillStyle = color;
        const step = Math.max(0.1, 8 / radius);
        for (let angle = 0; angle < Math.PI * 2; angle += step) {
          const px = cx + Math.cos(angle) * radius;
          const py = cy + Math.sin(angle) * radius;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-size / 2, -1.5, size, 3);
          ctx.restore();
        }
      } else {
        ctx.lineWidth = tool === 'highlighter' ? size * 1.6 : size;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      return;
    }

    if (stroke.shape === 'rectangle') {
      if (points.length < 2) return;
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

      if (tool === 'eraser') {
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else if (tool !== 'spray' && tool !== 'rainbow') {
        ctx.strokeStyle = color;
      }

      if (tool === 'spray') {
        ctx.fillStyle = color;
        const perimeter = 2 * (w + h);
        if (perimeter > 0) {
          const dotCount = Math.max(10, Math.floor(perimeter / 5));
          const seed = Math.abs(Math.sin(left * 12.9898 + top * 78.233) * 43758.5453) % 1;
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
            
            ctx.beginPath();
            ctx.arc(dx + scatterX, dy + scatterY, Math.max(0.5, size / 15), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (tool === 'rainbow') {
        const perimeter = 2 * (w + h);
        if (perimeter > 0) {
          const segmentCount = 36;
          for (let j = 0; j < segmentCount; j++) {
            const hue = (j * (360 / segmentCount)) % 360;
            ctx.strokeStyle = `hsla(${hue}, 95%, 60%, ${opacity})`;
            ctx.lineWidth = size;
            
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
            ctx.beginPath();
            ctx.moveTo(pt1.x, pt1.y);
            ctx.lineTo(pt2.x, pt2.y);
            ctx.stroke();
          }
        }
      } else if (tool === 'neon') {
        ctx.save();
        ctx.shadowBlur = size * 1.3;
        ctx.shadowColor = color;
        ctx.lineWidth = size * 1.2;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.rect(left, top, w, h);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.lineWidth = size * 0.35 + 1.2;
        ctx.strokeStyle = '#ffffff';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.rect(left, top, w, h);
        ctx.stroke();
        ctx.restore();
      } else if (tool === 'calligraphy') {
        ctx.fillStyle = color;
        const perimeter = 2 * (w + h);
        if (perimeter > 0) {
          const step = Math.max(2, perimeter / 100);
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
            ctx.save();
            ctx.translate(dx, dy);
            ctx.rotate(Math.PI / 4);
            ctx.fillRect(-size / 2, -1.5, size, 3);
            ctx.restore();
          }
        }
      } else {
        ctx.lineWidth = tool === 'highlighter' ? size * 1.6 : size;
        ctx.beginPath();
        ctx.rect(left, top, w, h);
        ctx.stroke();
      }
      return;
    }

    if (tool === 'rainbow') {
      if (points.length < 2) {
        const p = points[0];
        ctx.fillStyle = `hsla(0, 95%, 60%, ${opacity})`;
        ctx.beginPath();
        const pr = isPressureSensitive ? getPressure(p) : 0.5;
        const currentSize = getWidthAtPressure(size, pr);
        ctx.arc(p.x - xCenter, p.y - yCenter, currentSize / 2, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        const hue = (i * 6) % 360;
        ctx.strokeStyle = `hsla(${hue}, 95%, 60%, ${opacity})`;
        
        const pr = isPressureSensitive ? (getPressure(p1) + getPressure(p2)) / 2 : 0.5;
        ctx.lineWidth = getWidthAtPressure(size, pr);
        
        ctx.beginPath();
        ctx.moveTo(p1.x - xCenter, p1.y - yCenter);
        ctx.lineTo(p2.x - xCenter, p2.y - yCenter);
        ctx.stroke();
      }
    } else if (tool === 'spray') {
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const rx = p.x - xCenter;
        const ry = p.y - yCenter;
        
        // Seeding offsets deterministically from actual coordinates
        // This ensures the custom spray pattern rendering is identical on every redraw
        const seed = Math.abs(Math.sin(rx * 12.9898 + ry * 78.233) * 43758.5453) % 1;
        
        const pr = isPressureSensitive ? getPressure(p) : 0.5;
        const currentSize = getWidthAtPressure(size, pr);
        
        const density = Math.min(30, Math.floor(currentSize * 1.5));
        for (let j = 0; j < density; j++) {
          const dotAngle = (j * 137.5 + seed * 360) * (Math.PI / 180);
          const dotRadius = Math.sqrt(j / density) * (currentSize / 1.7);
          const dotX = rx + Math.cos(dotAngle) * dotRadius;
          const dotY = ry + Math.sin(dotAngle) * dotRadius;
          ctx.beginPath();
          ctx.arc(dotX, dotY, 0.6 + (j % 2) * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (tool === 'calligraphy') {
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const pr = isPressureSensitive ? getPressure(p) : 0.5;
        const currentSize = getWidthAtPressure(size, pr);
        
        ctx.save();
        ctx.translate(p.x - xCenter, p.y - yCenter);
        ctx.rotate(Math.PI / 4); // 45-degree hand calligraphy angle
        ctx.fillRect(-currentSize / 2, -1.5, currentSize, 3);
        ctx.restore();
      }
    } else {
      // Pen, Neon, Highlighter, Eraser with bezier curves smoothing
      if (points.length === 1) {
        const p = points[0];
        ctx.beginPath();
        if (tool === 'eraser') {
          ctx.fillStyle = 'rgba(0,0,0,1)';
        } else {
          ctx.fillStyle = color;
        }
        const pr = isPressureSensitive ? getPressure(p) : 0.5;
        const currentSize = getWidthAtPressure(size, pr);
        ctx.arc(p.x - xCenter, p.y - yCenter, currentSize / 2, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (tool === 'neon') {
        if (isPressureSensitive) {
          // NEON WITH POINTER PRESSURE VARIANCE
          // Step 1: Render outer glow with dynamic widths segment-by-segment
          ctx.save();
          ctx.shadowColor = color;
          
          let currentX = points[0].x - xCenter;
          let currentY = points[0].y - yCenter;
          
          for (let i = 1; i < points.length - 1; i++) {
            const xc = ((points[i].x + points[i + 1].x) / 2) - xCenter;
            const yc = ((points[i].y + points[i + 1].y) / 2) - yCenter;
            
            const pr = getPressure(points[i]);
            const segmentSize = getWidthAtPressure(size, pr);
            
            ctx.shadowBlur = segmentSize * 1.3;
            ctx.lineWidth = segmentSize * 1.2;
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(currentX, currentY);
            ctx.quadraticCurveTo(points[i].x - xCenter, points[i].y - yCenter, xc, yc);
            ctx.stroke();
            
            currentX = xc;
            currentY = yc;
          }
          
          if (points.length > 1) {
            const lastPoint = points[points.length - 1];
            const pr = getPressure(lastPoint);
            const segmentSize = getWidthAtPressure(size, pr);
            ctx.shadowBlur = segmentSize * 1.3;
            ctx.lineWidth = segmentSize * 1.2;
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(currentX, currentY);
            ctx.lineTo(lastPoint.x - xCenter, lastPoint.y - yCenter);
            ctx.stroke();
          }
          ctx.restore();

          // Step 2: Render inner core with dynamic widths segment-by-segment
          ctx.save();
          ctx.strokeStyle = '#ffffff';
          ctx.shadowBlur = 0;
          
          currentX = points[0].x - xCenter;
          currentY = points[0].y - yCenter;
          
          for (let i = 1; i < points.length - 1; i++) {
            const xc = ((points[i].x + points[i + 1].x) / 2) - xCenter;
            const yc = ((points[i].y + points[i + 1].y) / 2) - yCenter;
            
            const pr = getPressure(points[i]);
            const segmentSize = getWidthAtPressure(size, pr);
            
            ctx.lineWidth = segmentSize * 0.35 + 1.2;
            ctx.beginPath();
            ctx.moveTo(currentX, currentY);
            ctx.quadraticCurveTo(points[i].x - xCenter, points[i].y - yCenter, xc, yc);
            ctx.stroke();
            
            currentX = xc;
            currentY = yc;
          }
          
          if (points.length > 1) {
            const lastPoint = points[points.length - 1];
            const pr = getPressure(lastPoint);
            const segmentSize = getWidthAtPressure(size, pr);
            ctx.lineWidth = segmentSize * 0.35 + 1.2;
            ctx.beginPath();
            ctx.moveTo(currentX, currentY);
            ctx.lineTo(lastPoint.x - xCenter, lastPoint.y - yCenter);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          // Standard constant-width Neon rendering
          ctx.save();
          ctx.shadowBlur = size * 1.3;
          ctx.shadowColor = color;
          ctx.lineWidth = size * 1.2;
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(points[0].x - xCenter, points[0].y - yCenter);
          for (let i = 1; i < points.length - 1; i++) {
            const xc = ((points[i].x + points[i + 1].x) / 2) - xCenter;
            const yc = ((points[i].y + points[i + 1].y) / 2) - yCenter;
            ctx.quadraticCurveTo(points[i].x - xCenter, points[i].y - yCenter, xc, yc);
          }
          ctx.lineTo(points[points.length - 1].x - xCenter, points[points.length - 1].y - yCenter);
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.lineWidth = size * 0.35 + 1.2;
          ctx.strokeStyle = '#ffffff';
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.moveTo(points[0].x - xCenter, points[0].y - yCenter);
          for (let i = 1; i < points.length - 1; i++) {
            const xc = ((points[i].x + points[i + 1].x) / 2) - xCenter;
            const yc = ((points[i].y + points[i + 1].y) / 2) - yCenter;
            ctx.quadraticCurveTo(points[i].x - xCenter, points[i].y - yCenter, xc, yc);
          }
          ctx.lineTo(points[points.length - 1].x - xCenter, points[points.length - 1].y - yCenter);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        // PEN, HIGHLIGHTER, ERASER
        if (isPressureSensitive) {
          // VARIABLE-WIDTH DRAW / SEAMLESS CONNECTION
          if (tool === 'eraser') {
            ctx.strokeStyle = 'rgba(0,0,0,1)';
          } else {
            ctx.strokeStyle = color;
          }

          let currentX = points[0].x - xCenter;
          let currentY = points[0].y - yCenter;

          for (let i = 1; i < points.length - 1; i++) {
            const xc = ((points[i].x + points[i + 1].x) / 2) - xCenter;
            const yc = ((points[i].y + points[i + 1].y) / 2) - yCenter;

            const pr = getPressure(points[i]);
            const segmentSize = getWidthAtPressure(size, pr);
            
            ctx.lineWidth = tool === 'highlighter' ? segmentSize * 1.6 : segmentSize;

            ctx.beginPath();
            ctx.moveTo(currentX, currentY);
            ctx.quadraticCurveTo(points[i].x - xCenter, points[i].y - yCenter, xc, yc);
            ctx.stroke();

            currentX = xc;
            currentY = yc;
          }

          if (points.length > 1) {
            const lastPoint = points[points.length - 1];
            const pr = getPressure(lastPoint);
            const segmentSize = getWidthAtPressure(size, pr);
            
            ctx.lineWidth = tool === 'highlighter' ? segmentSize * 1.6 : segmentSize;
            ctx.beginPath();
            ctx.moveTo(currentX, currentY);
            ctx.lineTo(lastPoint.x - xCenter, lastPoint.y - yCenter);
            ctx.stroke();
          }
        } else {
          // STANDARD CONSTANT-WIDTH DRAW
          ctx.beginPath();
          ctx.moveTo(points[0].x - xCenter, points[0].y - yCenter);
          for (let i = 1; i < points.length - 1; i++) {
            const xc = ((points[i].x + points[i + 1].x) / 2) - xCenter;
            const yc = ((points[i].y + points[i + 1].y) / 2) - yCenter;
            ctx.quadraticCurveTo(points[i].x - xCenter, points[i].y - yCenter, xc, yc);
          }
          ctx.lineTo(points[points.length - 1].x - xCenter, points[points.length - 1].y - yCenter);
          ctx.stroke();
        }
      }
    }
  };

  // Perform symmetry replication
  if (symmetry === 'none') {
    drawBaseSegment();
  } else if (symmetry === 'horizontal') {
    drawBaseSegment();
    ctx.save();
    ctx.scale(-1, 1);
    drawBaseSegment();
    ctx.restore();
  } else if (symmetry === 'vertical') {
    drawBaseSegment();
    ctx.save();
    ctx.scale(1, -1);
    drawBaseSegment();
    ctx.restore();
  } else if (symmetry === 'radial-4') {
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      drawBaseSegment();
      ctx.restore();
    }
  } else if (symmetry === 'radial-8') {
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      if (i % 2 === 1) {
        ctx.scale(-1, 1);
      }
      drawBaseSegment();
      ctx.restore();
    }
  }

  ctx.restore();
};
export default renderStroke;
