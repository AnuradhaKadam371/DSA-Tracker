import { create } from 'zustand';

export const useUIStore = create((set) => ({
  sidebarOpen: true,
  reviewModalOpen: false,
  selectedProblem: null,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  openReviewModal: (problem) =>
    set({ reviewModalOpen: true, selectedProblem: problem }),

  closeReviewModal: () =>
    set({ reviewModalOpen: false, selectedProblem: null }),
}));
