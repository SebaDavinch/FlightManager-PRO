import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

interface CurvedFlightPathProps {
  from: [number, number];
  to: [number, number];
  color?: string;
  weight?: number;
  opacity?: number;
  animate?: boolean;
  gradient?: boolean;
  onClick?: () => void;
}

export function CurvedFlightPath({
  from,
  to,
  color = '#06b6d4',
  weight = 1.5,
  opacity = 0.5,
  animate = false,
  onClick
}: CurvedFlightPathProps) {
  const map = useMap();
  const onClickRef = useRef(onClick);

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  useEffect(() => {
    if (!map) return;

    // Calculate the curved path points
    const latlngs = generateCurvedPath(from, to);

    // Create the curved polyline
    // Using default renderer (Canvas) for performance
    const polyline = L.polyline(latlngs, {
      color: color,
      weight: weight,
      opacity: animate ? 0 : opacity,
      smoothFactor: 1,
      interactive: true
    }).addTo(map);

    if (onClickRef.current) {
        polyline.on('click', () => {
            if (onClickRef.current) onClickRef.current();
        });
        polyline.setStyle({ cursor: 'pointer' });
    }

    // Add fade-in animation if needed (simple opacity transition via setStyle)
    if (animate) {
      // Small timeout to allow render
      setTimeout(() => {
          polyline.setStyle({ opacity: opacity });
      }, 50);
    }

    // Cleanup
    return () => {
      map.removeLayer(polyline);
    };
  }, [map, from, to, color, weight, opacity, animate]); 

  return null;
}

// Generate curved path between two points
function generateCurvedPath(
  from: [number, number],
  to: [number, number],
  numPoints: number = 60 // Reduced from 100 for performance
): [number, number][] {
  const [lat1, lng1] = from;
  const [lat2, lng2] = to;

  // Calculate distance
  const dLat = lat2 - lat1;
  const dLng = lng2 - lng1;
  const distance = Math.sqrt(dLat * dLat + dLng * dLng);

  // Calculate curvature - higher for longer distances
  const curvature = distance * 0.3;

  // Calculate control point for bezier curve
  const midLat = (lat1 + lat2) / 2;
  const midLng = (lng1 + lng2) / 2;

  // Offset the control point perpendicular to the line
  const angle = Math.atan2(dLng, dLat);
  const perpAngle = angle + Math.PI / 2;

  const controlLat = midLat + Math.cos(perpAngle) * curvature;
  const controlLng = midLng + Math.sin(perpAngle) * curvature;

  // Generate points along the quadratic bezier curve
  const points: [number, number][] = [];
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const lat = quadraticBezier(lat1, controlLat, lat2, t);
    const lng = quadraticBezier(lng1, controlLng, lng2, t);
    points.push([lat, lng]);
  }

  return points;
}

// Quadratic Bezier curve calculation
function quadraticBezier(p0: number, p1: number, p2: number, t: number): number {
  const oneMinusT = 1 - t;
  return oneMinusT * oneMinusT * p0 + 2 * oneMinusT * t * p1 + t * t * p2;
}
