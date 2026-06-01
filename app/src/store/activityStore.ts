import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Activity } from '@/types';

interface ActivityStore {
  activities: Activity[];
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;
  getRecentActivities: (limit?: number) => Activity[];
}

export const useActivityStore = create<ActivityStore>()(
  persist(
    (set, get) => ({
      // FIX6: Start with empty activities instead of DEMO_ACTIVITIES
      activities: [],

      addActivity: (activityData) => {
        const newActivity: Activity = {
          ...activityData,
          id: uuidv4(),
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          activities: [newActivity, ...state.activities],
        }));
      },

      getRecentActivities: (limit = 10) => {
        return get().activities.slice(0, limit);
      },
    }),
    {
      name: 'wudhi-activities',
      partialize: (state) => ({
        activities: state.activities,
      }),
    }
  )
);
