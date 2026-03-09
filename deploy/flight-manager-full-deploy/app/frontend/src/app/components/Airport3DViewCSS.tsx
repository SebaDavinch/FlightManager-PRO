import { useState } from 'react';
import { motion } from 'motion/react';

interface Airport3DViewCSSProps {
  airportCode: string;
  airportName: string;
  activeFlights?: number;
}

// CSS-based 3D Airport без Three.js
export function Airport3DViewCSS({ airportCode, airportName, activeFlights = 3 }: Airport3DViewCSSProps) {
  const [rotation, setRotation] = useState({ x: 20, y: 45 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    
    setRotation(prev => ({
      x: Math.max(-30, Math.min(60, prev.x - deltaY * 0.5)),
      y: prev.y + deltaX * 0.5
    }));
    
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="relative w-full h-[600px] bg-gradient-to-b from-sky-900 via-sky-700 to-sky-600 rounded-lg overflow-hidden select-none">
      {/* Инфо панель */}
      <div className="absolute top-4 left-4 z-20 bg-black/70 backdrop-blur-sm px-4 py-3 rounded-lg border border-cyan-500/30">
        <div className="text-cyan-400 text-sm font-mono">
          <div className="text-lg font-bold">{airportCode}</div>
          <div className="text-xs text-gray-400">{airportName}</div>
          <div className="mt-2 text-xs">
            <span className="text-green-400">● </span>
            Active Flights: {activeFlights}
          </div>
        </div>
      </div>

      {/* Легенда управления */}
      <div className="absolute bottom-4 right-4 z-20 bg-black/70 backdrop-blur-sm px-3 py-2 rounded-lg border border-cyan-500/30">
        <div className="text-xs text-gray-300 space-y-1">
          <div>🖱️ Drag to Rotate</div>
          <div>🎨 Pure CSS 3D</div>
        </div>
      </div>

      {/* 3D Scene Container */}
      <div 
        className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ perspective: '1200px' }}
      >
        <div 
          className="relative"
          style={{
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transformStyle: 'preserve-3d',
            transition: isDragging ? 'none' : 'transform 0.3s ease-out',
            width: '800px',
            height: '600px'
          }}
        >
          {/* Ground */}
          <div 
            className="absolute bg-gradient-to-br from-green-800 to-green-900"
            style={{
              width: '1000px',
              height: '1000px',
              transform: 'translateX(-50%) translateY(-50%) rotateX(90deg)',
              left: '50%',
              top: '50%',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Grid lines */}
            <div className="absolute inset-0 opacity-20">
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={`h-${i}`} className="absolute w-full h-px bg-white" style={{ top: `${i * 5}%` }} />
              ))}
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={`v-${i}`} className="absolute h-full w-px bg-white" style={{ left: `${i * 5}%` }} />
              ))}
            </div>
          </div>

          {/* Runway */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="absolute bg-gradient-to-br from-gray-700 to-gray-800"
            style={{
              width: '600px',
              height: '80px',
              transform: 'translateX(-50%) translateY(-50%) translateZ(2px)',
              left: '50%',
              top: '50%',
              transformStyle: 'preserve-3d',
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            }}
          >
            {/* Center line */}
            <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2">
              {Array.from({ length: 15 }).map((_, i) => (
                <div 
                  key={i} 
                  className="absolute w-full h-8 bg-white"
                  style={{ top: `${i * 40}px` }}
                />
              ))}
            </div>

            {/* Side lights */}
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={`light-${i}`}>
                <div 
                  className="absolute w-2 h-2 rounded-full bg-green-400 animate-pulse"
                  style={{ 
                    left: '10px',
                    top: `${10 + i * 28}px`,
                    boxShadow: '0 0 10px #4ade80'
                  }}
                />
                <div 
                  className="absolute w-2 h-2 rounded-full bg-green-400 animate-pulse"
                  style={{ 
                    right: '10px',
                    top: `${10 + i * 28}px`,
                    boxShadow: '0 0 10px #4ade80'
                  }}
                />
              </div>
            ))}

            {/* Runway markings */}
            <div className="absolute top-4 left-8 text-cyan-400 text-2xl font-bold opacity-50">09L</div>
            <div className="absolute bottom-4 right-8 text-cyan-400 text-2xl font-bold opacity-50">27R</div>
          </motion.div>

          {/* Terminal Building */}
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="absolute"
            style={{
              width: '200px',
              height: '100px',
              left: '50%',
              top: '30%',
              transform: 'translateX(-50%) translateZ(50px)',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Front face */}
            <div 
              className="absolute inset-0 bg-gradient-to-br from-gray-300 to-gray-400 border border-gray-500"
              style={{
                transform: 'translateZ(40px)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
              }}
            >
              {/* Windows */}
              <div className="grid grid-cols-5 gap-2 p-4">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="bg-gradient-to-br from-cyan-400 to-blue-500 opacity-70 rounded-sm"
                    style={{ height: '20px' }}
                  />
                ))}
              </div>
              
              {/* Terminal label */}
              <div className="absolute bottom-2 left-0 right-0 text-center text-xs font-bold text-gray-600">
                TERMINAL 1
              </div>
            </div>

            {/* Top face (roof) */}
            <div 
              className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-800"
              style={{
                transform: 'rotateX(90deg) translateZ(50px)',
                width: '200px',
                height: '80px',
              }}
            />

            {/* Side face */}
            <div 
              className="absolute bg-gradient-to-br from-gray-400 to-gray-500"
              style={{
                width: '80px',
                height: '100px',
                transform: 'rotateY(90deg) translateZ(120px)',
              }}
            />
          </motion.div>

          {/* Control Tower */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="absolute"
            style={{
              width: '60px',
              height: '150px',
              left: '20%',
              top: '40%',
              transform: 'translateZ(5px)',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Tower base */}
            <div 
              className="absolute bottom-0 w-full h-24 bg-gradient-to-br from-gray-400 to-gray-500"
              style={{
                transform: 'translateZ(20px)',
              }}
            />

            {/* Tower cabin */}
            <div 
              className="absolute top-0 w-full h-16 bg-gradient-to-br from-gray-700 to-gray-800 border-2 border-cyan-500/50"
              style={{
                transform: 'translateZ(20px)',
                boxShadow: '0 0 20px rgba(6, 182, 212, 0.5)'
              }}
            >
              {/* Windows */}
              <div className="grid grid-cols-3 gap-1 p-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="bg-cyan-400 opacity-70 rounded-sm"
                    style={{ height: '8px' }}
                  />
                ))}
              </div>
            </div>

            {/* Antenna */}
            <div 
              className="absolute -top-8 left-1/2 w-1 h-10 bg-red-500 -translate-x-1/2"
              style={{ transform: 'translateX(-50%) translateZ(20px)' }}
            >
              <div className="absolute -top-2 left-1/2 w-3 h-3 rounded-full bg-red-600 -translate-x-1/2 animate-pulse" />
            </div>
          </motion.div>

          {/* Aircraft 1 - Takeoff */}
          <motion.div
            animate={{
              x: [0, 100, 200, 300],
              y: [0, -20, -50, -100],
              z: [0, 10, 30, 60],
              rotateY: [0, 5, 10, 15],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute"
            style={{
              width: '80px',
              height: '20px',
              left: '30%',
              top: '50%',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Fuselage */}
            <div className="absolute inset-0 bg-gradient-to-r from-gray-200 to-white rounded-full shadow-lg" />
            
            {/* Wings */}
            <div 
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-2 bg-gray-300"
              style={{ transform: 'translateX(-50%) translateY(-50%) translateZ(-5px)' }}
            />
            
            {/* Tail */}
            <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0 border-l-8 border-l-blue-600 border-t-4 border-t-transparent border-b-4 border-b-transparent" />
          </motion.div>

          {/* Aircraft 2 - Landing */}
          <motion.div
            animate={{
              x: [300, 200, 100, 0],
              y: [-100, -50, -20, 0],
              z: [60, 30, 10, 0],
              rotateY: [180, 185, 190, 195],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute"
            style={{
              width: '80px',
              height: '20px',
              left: '60%',
              top: '30%',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Fuselage */}
            <div className="absolute inset-0 bg-gradient-to-r from-white to-gray-200 rounded-full shadow-lg" />
            
            {/* Wings */}
            <div 
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-2 bg-gray-300"
              style={{ transform: 'translateX(-50%) translateY(-50%) translateZ(-5px)' }}
            />
            
            {/* Tail */}
            <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0 border-l-8 border-l-red-600 border-t-4 border-t-transparent border-b-4 border-b-transparent" />
          </motion.div>

          {/* Aircraft 3 - Taxiing */}
          {activeFlights > 2 && (
            <motion.div
              animate={{
                x: [-100, 0, 100, 0, -100],
                rotateY: [0, 90, 180, 270, 360],
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute"
              style={{
                width: '60px',
                height: '16px',
                left: '40%',
                top: '60%',
                transform: 'translateZ(2px)',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Fuselage */}
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-200 to-yellow-300 rounded-full shadow-md" />
              
              {/* Wings */}
              <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-1.5 bg-yellow-400"
                style={{ transform: 'translateX(-50%) translateY(-50%) translateZ(-3px)' }}
              />
              
              {/* Tail */}
              <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-0 h-0 border-l-6 border-l-green-600 border-t-3 border-t-transparent border-b-3 border-b-transparent" />
            </motion.div>
          )}

          {/* Airport Code on ground */}
          <div 
            className="absolute text-white/20 text-9xl font-bold pointer-events-none"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translateX(-50%) translateY(-50%) rotateX(90deg) translateZ(-2px)',
              textShadow: '2px 2px 10px rgba(0,0,0,0.5)',
            }}
          >
            {airportCode}
          </div>

          {/* Taxiways */}
          <div 
            className="absolute bg-gray-600 opacity-50"
            style={{
              width: '400px',
              height: '40px',
              left: '30%',
              top: '55%',
              transform: 'translateZ(1px)',
            }}
          >
            {/* Yellow lines */}
            {Array.from({ length: 8 }).map((_, i) => (
              <div 
                key={i}
                className="absolute top-1/2 -translate-y-1/2 w-12 h-1 bg-yellow-400"
                style={{ left: `${i * 50}px` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}