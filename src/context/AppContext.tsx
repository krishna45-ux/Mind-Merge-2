import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { 
  supabase, 
  mockDb, 
  DEFAULT_NOTES, 
  DEFAULT_PROFILES, 
  generateUuid,
  fetchNotesWithFallback, 
  insertNoteWithFallback, 
  updateNoteWithFallback, 
  updateProfileWithFallback,
  uploadNotePdfWithFallback
} from '../lib/supabase';
import { generateContent } from '../lib/api';

// ─── Types ──────────────────────────────────────────────────────
export interface Subject {
  id: string;
  name: string;
  icon: string; // emoji
}

export interface Note {
  id: string;
  title: string;
  content: string;
  subjectId: string;
  authorName: string;
  authorRole: 'teacher' | 'student';
  authorAvatar: string;
  type: 'raw' | 'master'; // raw = individual upload, master = AI-merged
  aiRating: number; // 1-5, assigned by "AI" on upload
  studentRatings: number[]; // array of individual ratings from students
  keywords: string[];
  createdAt: string; // ISO date
  pdfData?: string; // Base64 data URL of the PDF
  pdfName?: string; // Filename of the PDF
  importantQuestions?: { question: string; answer: string }[];
  quiz?: { question: string; options: string[]; answer: string }[];
  flashcards?: { front: string; back: string }[];
}

export interface TeacherProfile {
  name: string;
  avatar: string;
  coins: number;
  uploadCount: number;
}

// ─── Mock subjects ──────────────────────────────────────────────
const SUBJECTS: Subject[] = [
  { id: 'cs-ai', name: 'Artificial Intelligence', icon: '🤖' },
  { id: 'cs-ml', name: 'Machine Learning', icon: '🧠' },
  { id: 'cs-ds', name: 'Data Structures', icon: '🌲' },
  { id: 'math-la', name: 'Linear Algebra', icon: '📐' },
  { id: 'phy-qm', name: 'Quantum Mechanics', icon: '⚛️' },
];

// Helper to map DB representation to frontend model
const mapNoteFromDb = (dbNote: any): Note => ({
  id: dbNote.id,
  title: dbNote.title,
  content: dbNote.content,
  subjectId: dbNote.subject_id,
  authorName: dbNote.author_name,
  authorRole: dbNote.author_role,
  authorAvatar: dbNote.author_avatar,
  type: dbNote.type,
  aiRating: dbNote.ai_rating,
  studentRatings: dbNote.student_ratings || [],
  keywords: dbNote.keywords || [],
  createdAt: dbNote.created_at || dbNote.createdAt || new Date().toISOString(),
  pdfData: dbNote.pdf_data || undefined,
  pdfName: dbNote.pdf_name || undefined,
  importantQuestions: dbNote.important_questions || [],
  quiz: dbNote.quiz || [],
  flashcards: dbNote.flashcards || [],
});

const mapNoteToDb = (note: Partial<Note>) => {
  const dbNote: any = {};
  if (note.id !== undefined) dbNote.id = note.id;
  if (note.title !== undefined) dbNote.title = note.title;
  if (note.content !== undefined) dbNote.content = note.content;
  if (note.subjectId !== undefined) dbNote.subject_id = note.subjectId;
  if (note.authorName !== undefined) dbNote.author_name = note.authorName;
  if (note.authorRole !== undefined) dbNote.author_role = note.authorRole;
  if (note.authorAvatar !== undefined) dbNote.author_avatar = note.authorAvatar;
  if (note.type !== undefined) dbNote.type = note.type;
  if (note.aiRating !== undefined) dbNote.ai_rating = note.aiRating;
  if (note.studentRatings !== undefined) dbNote.student_ratings = note.studentRatings;
  if (note.keywords !== undefined) dbNote.keywords = note.keywords;
  if (note.createdAt !== undefined) dbNote.created_at = note.createdAt;
  if (note.pdfData !== undefined) dbNote.pdf_data = note.pdfData;
  if (note.pdfName !== undefined) dbNote.pdf_name = note.pdfName;
  if (note.importantQuestions !== undefined) dbNote.important_questions = note.importantQuestions;
  if (note.quiz !== undefined) dbNote.quiz = note.quiz;
  if (note.flashcards !== undefined) dbNote.flashcards = note.flashcards;
  return dbNote;
};

export function extractJsonArray<T>(text: string, fallback: T[]): T[] {
  try {
    let clean = text.trim();
    if (clean.startsWith('```')) {
      const firstNewLine = clean.indexOf('\n');
      if (firstNewLine !== -1) {
        clean = clean.substring(firstNewLine + 1);
      }
      if (clean.endsWith('```')) {
        clean = clean.substring(0, clean.length - 3).trim();
      }
    }
    if (clean.startsWith('json')) {
      clean = clean.substring(4).trim();
    }
    return JSON.parse(clean) as T[];
  } catch (e) {
    console.warn("Failed to parse JSON directly:", e);
    try {
      const start = text.indexOf('[');
      const end = text.lastIndexOf(']');
      if (start !== -1 && end !== -1 && end > start) {
        return JSON.parse(text.substring(start, end + 1)) as T[];
      }
    } catch (innerErr) {
      console.error("Bracket parser also failed:", innerErr);
    }
    return fallback;
  }
}

export interface AddNoteResult {
  savedRemotely: boolean;
  pdfUploadedToStorage: boolean;
  warning?: string;
}

// ─── Context value shape ────────────────────────────────────────
interface AppContextValue {
  subjects: Subject[];
  notes: Note[];
  user: any;
  profile: any;
  loading: boolean;
  teacher: TeacherProfile;
  currentDraftNote: Note | null;
  setCurrentDraftNote: React.Dispatch<React.SetStateAction<Note | null>>;
  publishDraftNote: (draft: Note) => Promise<Note>;
  addNote: (note: Omit<Note, 'id' | 'createdAt'> & { pdfFile?: File }) => Promise<AddNoteResult>;
  updateNote: (noteId: string, updates: Partial<Note>) => Promise<void>;
  updateUserProfile: (updates: { name?: string; email?: string; avatar?: string; role?: string }) => Promise<void>;
  rateNote: (noteId: string, rating: number) => Promise<void>;
  addCoins: (amount: number) => Promise<void>;
  generateMasterNote: (subjectId: string) => Promise<Note>;
  getAiRating: () => number;
  login: (email: string, password: string) => Promise<{ error: any; role?: 'teacher' | 'student' }>;
  signup: (email: string, password: string, name: string, role: 'teacher' | 'student') => Promise<{ error: any }>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

// ─── Provider ───────────────────────────────────────────────────
export function AppContextProvider({ children }: { children: React.ReactNode }) {
  // Initialize notes from local storage / default seeded notes immediately
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const stored = mockDb.notes;
      if (stored && Array.isArray(stored) && stored.length > 0) {
        return stored.map(mapNoteFromDb);
      }
    } catch (e) {
      console.warn('Failed to read local notes cache:', e);
    }
    return DEFAULT_NOTES.map(mapNoteFromDb);
  });

  // Persist and restore active draft note across page refreshes
  const [currentDraftNote, setCurrentDraftNote] = useState<Note | null>(() => {
    try {
      const saved = localStorage.getItem('mindmerge_current_draft_note');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (currentDraftNote) {
        localStorage.setItem('mindmerge_current_draft_note', JSON.stringify(currentDraftNote));
      } else {
        localStorage.removeItem('mindmerge_current_draft_note');
      }
    } catch (e) {
      console.warn('Failed to sync draft note to storage:', e);
    }
  }, [currentDraftNote]);

  // Persist and restore user authentication state for the active browser session only
  const [user, setUser] = useState<any>(() => {
    try {
      const saved = sessionStorage.getItem('mindmerge_cached_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [profile, setProfile] = useState<any>(() => {
    try {
      const saved = sessionStorage.getItem('mindmerge_cached_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState<boolean>(true);

  // Mapped profile compatible with legacy teacher prop
  const teacher: TeacherProfile = {
    name: profile?.name || 'Dr. Anjali Sharma',
    avatar: profile?.avatar || '/avatars/anjali.svg',
    coins: profile?.coins ?? 120,
    uploadCount: profile?.upload_count ?? 3,
  };

  /** Fetch notes from database with seamless fallback */
  const loadNotes = useCallback(async () => {
    try {
      const { data } = await fetchNotesWithFallback();
      if (data && Array.isArray(data) && data.length > 0) {
        setNotes(data.map(mapNoteFromDb));
      }
    } catch (err) {
      console.error('Failed to load notes, using local cache:', err);
      setNotes(mockDb.notes.map(mapNoteFromDb));
    }
  }, []);

  /** Listen to authentication state changes */
  useEffect(() => {
    let active = true;

    // Fallback timer: if Supabase hangs for more than 2.5s, force loading complete
    const timeoutId = setTimeout(() => {
      if (active && loading) {
        console.warn('Auth loading timed out, proceeding with cached session.');
        setLoading(false);
      }
    }, 2500);

    const handleSession = async (currentUser: any) => {
      if (!active) return;
      setUser(currentUser);

      if (currentUser) {
        const fallbackProfile = {
          id: currentUser.id,
          email: currentUser.email || '',
          name: currentUser.user_metadata?.name || currentUser.email?.split('@')[0] || 'User',
          avatar: currentUser.user_metadata?.avatar || '/avatars/anjali.svg',
          role: currentUser.user_metadata?.role || 'student',
          coins: currentUser.user_metadata?.role === 'teacher' ? 120 : 40,
          upload_count: 0,
        };

        try {
          sessionStorage.setItem('mindmerge_cached_user', JSON.stringify(currentUser));
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', currentUser.id)
            .single();

          if (!active) return;

          if (profileData) {
            setProfile(profileData);
            sessionStorage.setItem('mindmerge_cached_profile', JSON.stringify(profileData));
          } else {
            await supabase.from('profiles').insert(fallbackProfile);
            if (active) {
              setProfile(fallbackProfile);
              sessionStorage.setItem('mindmerge_cached_profile', JSON.stringify(fallbackProfile));
            }
          }
        } catch (e) {
          console.error('Error fetching profile, using metadata fallback:', e);
          if (active) {
            setProfile(fallbackProfile);
            try {
              sessionStorage.setItem('mindmerge_cached_profile', JSON.stringify(fallbackProfile));
            } catch {}
          }
        }

        // Sync any pending uploads and refresh notes after signing in
        loadNotes();
      } else {
        setProfile(null);
        try {
          sessionStorage.removeItem('mindmerge_cached_user');
          sessionStorage.removeItem('mindmerge_cached_profile');
        } catch {}
      }
      
      if (active) setLoading(false);
      clearTimeout(timeoutId);
    };

    // 1. Check existing session (never keep a stale cached user if Supabase session is absent)
    supabase.auth.getSession().then(({ data: { session }, error }: any) => {
      if (error) {
        console.warn('Initial session check returned error; signing out local state:', error);
        handleSession(null);
        return;
      }
      handleSession(session?.user ?? null);
    }).catch((err: any) => {
      console.warn('Session promise rejected; signing out local state:', err);
      handleSession(null);
    });

    // 2. Listen for auth changes
    const { data: authSub } = supabase.auth.onAuthStateChange((event: string, session: any) => {
      if (event === 'INITIAL_SESSION') return;
      handleSession(session?.user ?? null);
    });

    loadNotes();

    return () => {
      active = false;
      clearTimeout(timeoutId);
      if (authSub?.subscription?.unsubscribe) {
        authSub.subscription.unsubscribe();
      }
    };
  }, [loadNotes]);

  /** Simulate an AI quality rating between 2.5 and 5.0 */
  const getAiRating = useCallback((): number => {
    const base = 2.5 + Math.random() * 2.5;
    return Math.round(base * 10) / 10;
  }, []);

  /** Add a new note with local-first persistence and Storage upload */
  const addNote = useCallback(
    async (note: Omit<Note, 'id' | 'createdAt'> & { pdfFile?: File }): Promise<AddNoteResult> => {
      const { pdfFile, ...noteFields } = note;
      const tempId = generateUuid();
      const newNote: Note = {
        ...noteFields,
        id: tempId,
        createdAt: new Date().toISOString(),
      };

      // Optimistic state update
      setNotes((prev) => [newNote, ...prev.filter((n) => n.id !== tempId)]);

      let pdfUploadedToStorage = false;
      let storageError: string | undefined;

      try {
        let resolvedPdfData = newNote.pdfData;
        if (pdfFile) {
          const uploaded = await uploadNotePdfWithFallback(pdfFile, newNote.pdfData);
          resolvedPdfData = uploaded.pdfData;
          pdfUploadedToStorage = uploaded.uploadedToStorage;
          storageError = uploaded.storageError;
        }

        const noteToPersist: Note = {
          ...newNote,
          pdfData: resolvedPdfData,
        };

        if (resolvedPdfData !== newNote.pdfData) {
          setNotes((prev) => prev.map((n) => (n.id === tempId ? noteToPersist : n)));
        }

        const dbNote = mapNoteToDb(noteToPersist);
        const { note: saved, savedRemotely, dbError } = await insertNoteWithFallback(dbNote);
        if (saved) {
          const mapped = mapNoteFromDb(saved);
          setNotes((prev) => prev.map((n) => (n.id === tempId ? mapped : n)));
        }

        const warnings = [storageError, dbError].filter(Boolean);
        return {
          savedRemotely,
          pdfUploadedToStorage,
          warning: warnings.length > 0 ? warnings.join(' ') : undefined,
        };
      } catch (err: any) {
        console.warn('Note saved in local mode:', err);
        return {
          savedRemotely: false,
          pdfUploadedToStorage,
          warning: err?.message || 'Saved locally only.',
        };
      }
    },
    []
  );

  /** Update an existing note with local-first persistence */
  const updateNote = useCallback(
    async (noteId: string, updates: Partial<Note>) => {
      setNotes((prev) =>
        prev.map((n) => (n.id === noteId ? { ...n, ...updates } : n))
      );

      try {
        const dbUpdates = mapNoteToDb(updates);
        await updateNoteWithFallback(noteId, dbUpdates);
      } catch (err) {
        console.warn('Note update failed to sync:', err);
      }
    },
    []
  );

  /** Let a student rate a note */
  const rateNote = useCallback(
    async (noteId: string, rating: number) => {
      let targetAuthorName = '';
      let targetAuthorRole = '';

      setNotes((prev) =>
        prev.map((n) => {
          if (n.id === noteId) {
            targetAuthorName = n.authorName;
            targetAuthorRole = n.authorRole;
            return { ...n, studentRatings: [...n.studentRatings, rating] };
          }
          return n;
        })
      );

      try {
        const target = notes.find((n) => n.id === noteId);
        const currentRatings = target ? [...target.studentRatings, rating] : [rating];
        await updateNoteWithFallback(noteId, { student_ratings: currentRatings });

        // Award coins if author is a teacher
        if (targetAuthorRole === 'teacher' || target?.authorRole === 'teacher') {
          const coinsReward = rating * 2;
          if (profile && (profile.name === targetAuthorName || profile.name === target?.authorName)) {
            const newCoins = (profile.coins || 0) + coinsReward;
            const updated = { ...profile, coins: newCoins };
            setProfile(updated);
            sessionStorage.setItem('mindmerge_cached_profile', JSON.stringify(updated));
            await updateProfileWithFallback(profile.id, { coins: newCoins });
          }
        }
      } catch (err) {
        console.warn('Error rating note:', err);
      }
    },
    [notes, profile]
  );

  /** Add coins directly */
  const addCoins = useCallback(async (amount: number) => {
    if (!profile) return;
    const newCoins = (profile.coins || 0) + amount;
    const newUploadCount = (profile.upload_count || 0) + 1;

    const updatedProfile = { ...profile, coins: newCoins, upload_count: newUploadCount };
    setProfile(updatedProfile);
    try {
      sessionStorage.setItem('mindmerge_cached_profile', JSON.stringify(updatedProfile));
    } catch {}

    await updateProfileWithFallback(profile.id, { coins: newCoins, upload_count: newUploadCount });
  }, [profile]);

  /** Update user profile */
  const updateUserProfile = useCallback(
    async (updates: { name?: string; email?: string; avatar?: string; role?: string }) => {
      if (!profile) return;
      const updatedProfile = { ...profile, ...updates };
      setProfile(updatedProfile);
      try {
        sessionStorage.setItem('mindmerge_cached_profile', JSON.stringify(updatedProfile));
        if (user) {
          const updatedUser = {
            ...user,
            user_metadata: {
              ...(user.user_metadata || {}),
              ...updates,
            },
          };
          setUser(updatedUser);
          sessionStorage.setItem('mindmerge_cached_user', JSON.stringify(updatedUser));
        }
      } catch {}

      await updateProfileWithFallback(profile.id, updates);
    },
    [profile, user]
  );

  /** Generate a master note for a given subject */
  const generateMasterNote = useCallback(
    async (subjectId: string): Promise<Note> => {
      const subjectNotes = notes.filter(
        (n) => n.subjectId === subjectId && n.type === 'raw',
      );
      const subject = SUBJECTS.find((s) => s.id === subjectId);

      // Build synthesized content by merging all note contents
      const mergedContent = subjectNotes
        .map((n, i) => `Source ${i + 1} (${n.title} by ${n.authorName}):\n${n.content}`)
        .join('\n\n');

      const subjectName = subject?.name ?? 'Subject';

      // Call Gemini to generate synthesis, quiz, flashcards, and important questions
      let masterNoteContent = '';
      let parsedQuiz: any[] = [];
      let parsedFlashcards: any[] = [];
      let parsedQuestions: any[] = [];

      try {
        const [masterRes, quizRes, flashRes, qRes] = await Promise.all([
          generateContent({
            prompt: `You are an expert educator. Synthesize the following study materials into a single comprehensive, university-level study note/guide with clear headings, detailed explanations, and key takeaways:\n\n${mergedContent}`,
            type: 'master-note'
          }),
          generateContent({
            prompt: `Generate a 5-question multiple-choice quiz based on this content:\n\n${mergedContent}`,
            type: 'quiz'
          }),
          generateContent({
            prompt: `Generate 5 flashcards based on this content:\n\n${mergedContent}`,
            type: 'flashcards'
          }),
          generateContent({
            prompt: `Generate 3-5 important questions with detailed answers based on this content:\n\n${mergedContent}`,
            type: 'important-questions'
          })
        ]);

        masterNoteContent = masterRes.content;
        parsedQuiz = extractJsonArray(quizRes.content, []);
        parsedFlashcards = extractJsonArray(flashRes.content, []);
        parsedQuestions = extractJsonArray(qRes.content, []);
      } catch (err) {
        console.error('Failed to generate master note with AI, using fallback:', err);
        masterNoteContent = `🏆 MASTER NOTE — ${subjectName}\n\nThis note synthesises ${subjectNotes.length} contribution(s) from all teachers.\n\n` +
          subjectNotes.map((n, i) => `── Source ${i + 1}: ${n.title} ──\n${n.content}`).join('\n\n');
        
        parsedQuiz = [
          {
            question: "Which of the following is NOT a common activation function?",
            options: ["ReLU", "Sigmoid", "Linear Regression", "Tanh"],
            answer: "Linear Regression"
          }
        ];
        parsedFlashcards = [
          {
            front: "Backpropagation",
            back: "The algorithm used to calculate gradients of the loss function with respect to the weights in an artificial neural network."
          }
        ];
        parsedQuestions = [
          {
            question: "Explain the concept of a Perceptron.",
            answer: "A perceptron is the fundamental unit of a neural network, acting as a linear classifier that maps inputs to outputs using weights and a bias."
          }
        ];
      }

      // Merge all keywords
      const allKeywords = Array.from(
        new Set(subjectNotes.flatMap((n) => n.keywords)),
      );

      const draftNote: Note = {
        id: `draft-${subjectId}-${Date.now()}`,
        title: `Master Note — ${subjectName}`,
        content: masterNoteContent,
        subjectId,
        authorName: 'MindMerge AI',
        authorRole: 'teacher',
        authorAvatar: '',
        type: 'master',
        aiRating: 5.0,
        studentRatings: [],
        keywords: allKeywords,
        importantQuestions: parsedQuestions,
        quiz: parsedQuiz,
        flashcards: parsedFlashcards,
        createdAt: new Date().toISOString()
      };

      setCurrentDraftNote(draftNote);
      return draftNote;
    },
    [notes]
  );

  /** Publish a draft master note with fallback */
  const publishDraftNote = useCallback(
    async (draft: Note): Promise<Note> => {
      const dbNote = mapNoteToDb(draft);
      delete dbNote.id;

      try {
        const { note: saved } = await insertNoteWithFallback(dbNote);
        const mapped = mapNoteFromDb(saved);
        setNotes((prev) => [mapped, ...prev.filter((n) => n.id !== mapped.id)]);
        setCurrentDraftNote(null);
        try {
          localStorage.removeItem('mindmerge_current_draft_note');
        } catch {}
        return mapped;
      } catch (error) {
        console.error('Error publishing note, using memory fallback:', error);
        const fallbackNote: Note = {
          ...draft,
          id: generateUuid(),
          createdAt: new Date().toISOString(),
        };
        setNotes((prev) => [fallbackNote, ...prev]);
        setCurrentDraftNote(null);
        return fallbackNote;
      }
    },
    []
  );

  /** Auth operations with resilient fallback */
  const login = useCallback(async (email: string, password: string): Promise<{ error: any; role?: 'teacher' | 'student' }> => {
    const isDemoAccount = DEFAULT_PROFILES.some(
      (p) => p.email.toLowerCase() === email.trim().toLowerCase()
    );

    // 1. Try Supabase Auth
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error && data?.session?.user) {
        const loggedUser = data.session.user;
        setUser(loggedUser);
        sessionStorage.setItem('mindmerge_cached_user', JSON.stringify(loggedUser));

        let resolvedRole: 'teacher' | 'student' =
          loggedUser.user_metadata?.role === 'teacher' ? 'teacher' : 'student';

        try {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', loggedUser.id)
            .single();
          if (profileData) {
            setProfile(profileData);
            sessionStorage.setItem('mindmerge_cached_profile', JSON.stringify(profileData));
            if (profileData.role === 'teacher' || profileData.role === 'student') {
              resolvedRole = profileData.role;
            }
          }
        } catch {}

        await loadNotes();
        return { error: null, role: resolvedRole };
      }
      if (error && !isDemoAccount && !error.message.includes('fetch') && !error.message.includes('Failed to fetch')) {
        return { error };
      }
    } catch (e: any) {
      console.warn('Remote sign-in failed, attempting local fallback:', e);
    }

    // 2. Local fallback auth if offline or demo accounts
    const localProfiles = mockDb.profiles;
    const matched = localProfiles.find(
      (p: any) => p.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (matched) {
      const sessionUser = {
        id: matched.id,
        email: matched.email,
        user_metadata: { name: matched.name, role: matched.role, avatar: matched.avatar },
      };
      setUser(sessionUser);
      setProfile(matched);
      sessionStorage.setItem('mindmerge_cached_user', JSON.stringify(sessionUser));
      sessionStorage.setItem('mindmerge_cached_profile', JSON.stringify(matched));
      await loadNotes();
      return { error: null, role: matched.role === 'teacher' ? 'teacher' : 'student' };
    }

    return {
      error: {
        message: 'Invalid credentials. You can use demo accounts teacher@mindmerge.ai or student@mindmerge.ai (any password).'
      }
    };
  }, [loadNotes]);

  const signup = useCallback(async (email: string, password: string, name: string, role: 'teacher' | 'student') => {
    // 1. Try Supabase Auth
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role,
            avatar: `/avatars/${role === 'teacher' ? 'anjali' : 'rahul'}.svg`,
          }
        }
      });
      if (!error && data?.user) {
        // If email confirmation is enabled on Supabase, data.session will be null
        if (!data.session) {
          return {
            error: {
              message: 'Account created! Please check your email and click the confirmation link before signing in.'
            }
          };
        }
        setUser(data.user);
        sessionStorage.setItem('mindmerge_cached_user', JSON.stringify(data.user));
        await loadNotes();
        return { error: null };
      }
      if (error && !error.message.includes('fetch') && !error.message.includes('Failed to fetch')) {
        return { error };
      }
    } catch (e: any) {
      console.warn('Remote sign-up failed, attempting local fallback:', e);
    }

    // 2. Local fallback registration (offline only)
    const newId = generateUuid();
    const newProf = {
      id: newId,
      email,
      name: name || email.split('@')[0],
      avatar: `/avatars/${role === 'teacher' ? 'anjali' : 'rahul'}.svg`,
      role,
      coins: role === 'teacher' ? 120 : 40,
      upload_count: 0,
      created_at: new Date().toISOString()
    };
    const existing = mockDb.profiles;
    mockDb.profiles = [...existing, newProf];

    const sessionUser = { id: newId, email, user_metadata: { name: newProf.name, role, avatar: newProf.avatar } };
    setUser(sessionUser);
    setProfile(newProf);
    sessionStorage.setItem('mindmerge_cached_user', JSON.stringify(sessionUser));
    sessionStorage.setItem('mindmerge_cached_profile', JSON.stringify(newProf));
    return { error: null };
  }, [loadNotes]);

  const logout = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    setUser(null);
    setProfile(null);
    try {
      sessionStorage.removeItem('mindmerge_cached_user');
      sessionStorage.removeItem('mindmerge_cached_profile');
      sessionStorage.removeItem('mindmerge_mock_session');
      sessionStorage.removeItem('mindmerge_app_stage');
      localStorage.removeItem('mindmerge_cached_user');
      localStorage.removeItem('mindmerge_cached_profile');
      localStorage.removeItem('mindmerge_mock_session');
      localStorage.removeItem('mindmerge_app_stage');
    } catch {}
  }, []);

  return (
    <AppContext.Provider
      value={{
        subjects: SUBJECTS,
        notes,
        user,
        profile,
        loading,
        teacher,
        currentDraftNote,
        setCurrentDraftNote,
        publishDraftNote,
        addNote,
        updateNote,
        updateUserProfile,
        rateNote,
        addCoins,
        generateMasterNote,
        getAiRating,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/** Hook to consume the context */
export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppContextProvider');
  return ctx;
}
