// 

import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MAN_WIDTH = 50; 

// बिना किसी एरे के सुरक्षित रूप से रैंडम लोकेशन (40, 100, 160, 220) निकालने का गणित
function getSafeRandomX() {
  const randomMultiplier = Math.floor(Math.random() * 4); 
  return 40 + randomMultiplier * 60; 
}

export default function ZombieFireGame() {
  // --- STATES ---
  const [gameStarted, setGameStarted] = useState(false); 
  const [currentScore, setCurrentScore] = useState(0); 
  const [highestScore, setHighestScore] = useState(0); 
  const [level, setLevel] = useState(1); 
  const [manX, setManX] = useState(120); 
  const [isFiring, setIsFiring] = useState(false); 

  // ज़ॉम्बीज़ की डायनामिक लिस्ट (लेवल 1 में शुरुआत में 1 ज़ॉम्बी होगा)
  const [zombies, setZombies] = useState([
    { id: 1, health: 100, xOffset: 120, color: 'rgba(0, 255, 0, 0.2)', isDead: false }
  ]);

  useEffect(() => {
    if (currentScore > highestScore) {
      setHighestScore(currentScore);
    }
  }, [currentScore]);

  // --- FUNCTIONS ---
  const moveLeft = () => {
    setManX((prev) => {
      const nextX = prev - 30; 
      return nextX < 0 ? 0 : nextX; 
    });
  };

  const moveRight = () => {
    setManX((prev) => {
      const nextX = prev + 30; 
      const maxRight = SCREEN_WIDTH - MAN_WIDTH - 40; 
      return nextX > maxRight ? maxRight : nextX; 
    });
  };

  const fireGun = () => {
    if (!gameStarted) return;
    
    setIsFiring(true); 
    const damage = 25;

    setZombies((prevZombies) => {
      let shotFired = false;
      
      const updatedZombies = prevZombies.map((zombie) => {
        // जो ज़ॉम्बी जीवित है केवल उसी पर पहली गोली लगेगी
        if (!zombie.isDead && !shotFired) {
          shotFired = true;
          const newHealth = zombie.health - damage;
          const newX = getSafeRandomX(); // गोली लगते ही जगह बदलेगी

          if (newHealth <= 0) {
            setCurrentScore((prev) => prev + 20);
            return { ...zombie, health: 0, isDead: true, xOffset: newX, color: 'rgba(255, 0, 0, 0.7)' }; // मरने पर लाल
          } else {
            setCurrentScore((prev) => prev + 5);
            return { ...zombie, health: newHealth, xOffset: newX, color: 'rgba(0, 255, 0, 0.2)' };
          }
        }
        return zombie;
      });

      // चेक करें कि क्या इस लेवल के सारे ज़ॉम्बीज़ मर चुके हैं?
      const allDead = updatedZombies.every((z) => z.isDead);

      if (allDead) {
        const nextLevel = level + 1;
        setLevel(nextLevel);
        
        // --- ज़ॉम्बीज़ बढ़ाने का लॉजिक ---
        // जितने लेवल होंगे, उतने नए हरे ज़ॉम्बीज़ जनरेट होंगे
        const newZombieList = [];
        for (let i = 1; i <= nextLevel; i++) {
          newZombieList.push({
            id: i,
            health: 100,
            xOffset: getSafeRandomX(),
            color: 'rgba(0, 255, 0, 0.2)',
            isDead: false
          });
        }
        return newZombieList;
      }

      return updatedZombies;
    });
    
    setTimeout(() => {
      setIsFiring(false);
    }, 120);
  };

  const resetGame = () => {
    setCurrentScore(0);
    setLevel(1);
    setZombies([{ id: 1, health: 100, xOffset: 120, color: 'rgba(0, 255, 0, 0.2)', isDead: false }]);
    setManX(120);
    setGameStarted(false);
  };

  return (
    <View style={styles.container}>
      {/* --- SCOREBOARD --- */}
      <View style={styles.scoreboard}>
        <Text style={styles.scoreText}>🏆 High Score: {highestScore}</Text>
        <Text style={styles.scoreText}>🎯 Current Score: {currentScore}</Text>
        <Text style={styles.scoreText}>⭐ LEVEL: {level}</Text>
      </View>

      {/* --- GAME AREA --- */}
      <View style={styles.gameArea}>
        
        {/* ज़ॉम्बीज़ की डायनामिक लिस्ट (लेवल के हिसाब से बढ़ेंगे और अलग-अलग ऊंचाई पर दिखेंगे) */}
        {zombies.map((zombie) => (
          <View 
            key={zombie.id} 
            style={[
              styles.zombieContainer, 
              { 
                left: zombie.xOffset, 
                top: 20 + (zombie.id * 55) // हर ज़ॉम्बी को अलग ऊंचाई देने के लिए
              }
            ]}
          >
            {zombie.health > 0 && (
              <View style={styles.healthBarOuter}>
                <View style={[styles.healthBarInner, { width: `${zombie.health}%` }]} />
              </View>
            )}
            
            <View style={[styles.zombieBox, { backgroundColor: zombie.color }]}>
              <Text style={styles.zombieText}>{"🧟"}</Text>
            </View>
            <Text style={styles.healthLabel}>HP: {zombie.health}</Text>
          </View>
        ))}

        {!gameStarted && <Text style={styles.hintText}>पहले गेम शुरू करें</Text>}

        {/* गोली का लेज़र इफ़ेक्ट */}
        {isFiring && (
          <View style={[styles.bulletLaser, { left: manX + MAN_WIDTH / 2 - 2 }]} />
        )}

        {/* नीचे बंदूकधारी आदमी */}
        <View style={[styles.manContainer, { left: manX }]}>
          <View style={styles.manHead}>
            <Text style={styles.faceEmoji}>🤠</Text>
          </View>
          <View style={styles.manBody} />
          <View style={styles.manGun} />
        </View>

      </View>

      {/* --- CONTROLS --- */}
      <View style={styles.controlsContainer}>
        {!gameStarted ? (
          <TouchableOpacity style={styles.startButton} onPress={() => setGameStarted(true)}>
            <Text style={styles.buttonText}>START GAME</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.actionControls}>
            <TouchableOpacity style={styles.moveButton} onPress={moveLeft}>
              <Text style={styles.buttonText}>◀ Left</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.fireButton} onPress={fireGun}>
              <Text style={styles.buttonText}>🔥 FIRE</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.moveButton} onPress={moveRight}>
              <Text style={styles.buttonText}>Right ▶</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
              <Text style={styles.buttonText}>🔄</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

// --- STYLING ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0c', paddingTop: 30, paddingHorizontal: 20 },
  scoreboard: { backgroundColor: '#16161a', padding: 12, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  scoreText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginVertical: 2 }, 
  gameArea: { flex: 1, backgroundColor: '#111113', borderRadius: 15, borderWidth: 2, borderColor: '#ff4444', position: 'relative', overflow: 'hidden' },
  
  zombieContainer: { position: 'absolute', alignItems: 'center', width: 60 },
  zombieBox: { padding: 5, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  zombieText: { fontSize: 35 },
  healthBarOuter: { width: 50, height: 5, backgroundColor: '#333', borderRadius: 3, overflow: 'hidden', marginBottom: 3 },
  healthBarInner: { height: '100%', backgroundColor: '#00ff00' }, 
  healthLabel: { color: '#aaa', fontSize: 10, marginTop: 2 },
  hintText: { color: '#666', fontSize: 14, textAlign: 'center', marginTop: 150, alignSelf: 'center' },
  
  bulletLaser: { position: 'absolute', top: 50, bottom: 75, width: 4, backgroundColor: '#ffcc00' },
  
  manContainer: { position: 'absolute', bottom: 20, width: MAN_WIDTH, height: 70, alignItems: 'center' },
  manHead: { width: 30, height: 30, backgroundColor: '#ffcc99', borderRadius: 15, justifyContent: 'center', alignItems: 'center', zIndex: 3 },
  faceEmoji: { fontSize: 16 },
  manBody: { width: 36, height: 35, backgroundColor: '#0055ff', borderRadius: 6, marginTop: -2, zIndex: 2 },
  manGun: { position: 'absolute', right: -2, bottom: 25, width: 8, height: 35, backgroundColor: '#555', borderRadius: 2, zIndex: 4 },
  
  controlsContainer: { marginVertical: 15, height: 60, justifyContent: 'center' },
  startButton: { backgroundColor: '#ff4444', paddingVertical: 15, borderRadius: 10, alignItems: 'center' },
  actionControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  moveButton: { flex: 1, backgroundColor: '#222', paddingVertical: 15, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#444' },
  fireButton: { flex: 1.5, backgroundColor: '#ff4444', paddingVertical: 15, borderRadius: 10, alignItems: 'center' },
  resetButton: { backgroundColor: '#333', padding: 15, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: 'bold' }
});
