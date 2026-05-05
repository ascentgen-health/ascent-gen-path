import { base44 } from '@/api/base44Client';
import { format, subDays } from 'date-fns';

/**
 * Generate realistic sample readings for the past 5-7 days
 * Gradually improves from slightly dormant to kindling range
 */
const generateSampleReadings = () => {
  const readings = [];
  const daysBack = 6; // 6 days of data

  for (let i = daysBack; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
    
    // Gradual improvement: early days slightly lower, later days warmer
    const temperatureProgression = 0.2 * ((daysBack - i) / daysBack);
    const pulseProgression = 3 * ((daysBack - i) / daysBack);
    
    const wakingTemp = 97.4 + temperatureProgression + (Math.random() * 0.2 - 0.1);
    const postmealTemp = 98.2 + temperatureProgression + (Math.random() * 0.2 - 0.1);
    const wakingPulse = Math.round(74 + pulseProgression + (Math.random() * 3 - 1.5));
    const postmealPulse = Math.round(82 + pulseProgression + (Math.random() * 3 - 1.5));

    const notes = [
      'Good sleep, regular meals',
      'Normal day, consistent intake',
      'Rested, steady energy',
      'Moderate activity, well fed',
      'Standard routine, no stress',
      'Consistent meals and sleep',
      'Good rhythm throughout the day'
    ][i] || '';

    readings.push({
      date,
      waking_temp: Math.round(wakingTemp * 10) / 10,
      postmeal_temp: Math.round(postmealTemp * 10) / 10,
      waking_pulse: wakingPulse,
      postmeal_pulse: postmealPulse,
      temp_location: 'oral',
      notes
    });
  }

  return readings;
};

/**
 * Seed sample readings for the current user
 * Only intended for development/testing
 */
export const seedSampleReadings = async () => {
  try {
    const readings = generateSampleReadings();
    const result = await base44.entities.Reading.bulkCreate(readings);
    return {
      success: true,
      count: readings.length,
      message: `Sample data added · Dashboard and Trends now have a short history for testing.`
    };
  } catch (error) {
    console.error('Seed data failed:', error);
    return {
      success: false,
      message: `Failed to seed data: ${error.message}`
    };
  }
};