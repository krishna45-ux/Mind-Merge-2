import { createClient } from '@supabase/supabase-js';

// Read configuration from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if credentials are valid and not placeholders
export const isSupabaseConfigured =
  !!supabaseUrl &&
  !!supabaseAnonKey &&
  supabaseUrl !== 'YOUR_SUPABASE_URL' &&
  supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY';

// Default mock data seed definitions
export const DEFAULT_PROFILES = [
  {
    id: 'mock-teacher-id-1',
    email: 'teacher@mindmerge.ai',
    name: 'Dr. Anjali Sharma',
    avatar: '/avatars/anjali.svg',
    role: 'teacher',
    coins: 120,
    upload_count: 3,
    created_at: new Date().toISOString(),
  },
  {
    id: 'mock-student-id-1',
    email: 'student@mindmerge.ai',
    name: 'Rahul Kumar',
    avatar: '/avatars/rahul.svg',
    role: 'student',
    coins: 40,
    upload_count: 1,
    created_at: new Date().toISOString(),
  }
];

export const DEFAULT_SUBJECTS = [
  { id: 'cs-ai', name: 'Artificial Intelligence', icon: '🤖' },
  { id: 'cs-ml', name: 'Machine Learning', icon: '🧠' },
  { id: 'cs-ds', name: 'Data Structures', icon: '🌲' },
  { id: 'math-la', name: 'Linear Algebra', icon: '📐' },
  { id: 'phy-qm', name: 'Quantum Mechanics', icon: '⚛️' },
];

export const DEFAULT_NOTES = [
  {
    id: 'n1',
    title: 'Introduction to Neural Networks',
    content: `Core Concepts\n• ANNs are computing systems inspired by biological neural networks.\n• Each artificial neuron receives inputs, applies learned weights, adds a bias term, and passes through an activation function.\n• ANNs excel at pattern recognition — image classification, NLP, forecasting, and recommendation systems.\n\nPerceptron Structure\n• A perceptron is the simplest decision-making unit in a neural network.\n• It combines weighted inputs into a single value and determines activation.\n• Stacking perceptrons across hidden layers enables complex decision boundaries.\n\nActivation Functions\n• Sigmoid: maps input to (0, 1). Useful for probability outputs.\n• ReLU: f(x) = max(0, x). Most popular for hidden layers.\n• Tanh: maps input to (-1, 1). Zero-centred alternative to Sigmoid.`,
    subject_id: 'cs-ai',
    author_name: 'Dr. Anjali Sharma',
    author_role: 'teacher',
    author_avatar: '/avatars/anjali.svg',
    type: 'raw',
    ai_rating: 4.5,
    student_ratings: [5, 4, 4, 5, 5],
    keywords: ['neural networks', 'perceptron', 'activation function', 'ANN', 'deep learning'],
    important_questions: [
      {
        question: 'What is an artificial neuron and how does it compute its output?',
        answer: 'An artificial neuron calculates the weighted sum of its inputs, adds a bias term, and passes the result through an activation function to generate its activation value.'
      },
      {
        question: 'Why are activation functions essential in deep neural networks?',
        answer: 'Activation functions introduce non-linearity into the network, enabling it to learn and model arbitrary, complex patterns that linear combinations cannot represent.'
      }
    ],
    quiz: [
      {
        question: 'Which activation function is most widely used in modern hidden layers?',
        options: ['Sigmoid', 'ReLU', 'Step Function', 'Linear'],
        answer: 'ReLU'
      },
      {
        question: 'What is the role of the bias parameter in a perceptron?',
        options: ['Prevents overfitting', 'Shifts the activation curve horizontally', 'Normalizes gradient variance', 'Caps output magnitude'],
        answer: 'Shifts the activation curve horizontally'
      }
    ],
    flashcards: [
      {
        front: 'Perceptron',
        back: 'The foundational building block of neural networks; takes weighted inputs, adds bias, and passes through an activation function.'
      },
      {
        front: 'ReLU Activation Function',
        back: 'f(x) = max(0, x). Addresses vanishing gradient for positive inputs and accelerates convergence during training.'
      }
    ],
    created_at: '2026-03-28T10:00:00Z',
  },
  {
    id: 'n2',
    title: 'Backpropagation & Gradient Descent',
    content: `Backpropagation\n• Algorithm for computing gradients of the loss function w.r.t. weights.\n• Uses the chain rule of calculus to propagate error backward.\n\nGradient Descent\n• Optimisation algorithm that iteratively adjusts weights to minimise loss.\n• Learning rate (α) controls step size.\n• Variants: SGD, Mini-Batch, Adam optimiser.`,
    subject_id: 'cs-ai',
    author_name: 'Prof. Raghav Mehta',
    author_role: 'teacher',
    author_avatar: '/avatars/raghav.svg',
    type: 'raw',
    ai_rating: 4.0,
    student_ratings: [4, 3, 5, 4],
    keywords: ['backpropagation', 'gradient descent', 'chain rule', 'optimisation', 'learning rate', 'adam'],
    important_questions: [
      {
        question: 'How does backpropagation use the chain rule?',
        answer: 'Backpropagation calculates the partial derivative of the error with respect to each weight by multiplying the gradients across successive layers backwards from output to input.'
      }
    ],
    quiz: [
      {
        question: 'What mathematical principle does backpropagation rely upon?',
        options: ["Calculus Chain Rule", "Bayes' Theorem", "Monte Carlo Sampling", "Fourier Transform"],
        answer: "Calculus Chain Rule"
      }
    ],
    flashcards: [
      {
        front: 'Backpropagation',
        back: 'Algorithm to compute gradients of the loss function with respect to every weight in the network via the chain rule.'
      },
      {
        front: 'Learning Rate (α)',
        back: 'Hyperparameter controlling the step size at each iteration while moving toward a minimum of a loss function.'
      }
    ],
    created_at: '2026-03-29T14:30:00Z',
  },
  {
    id: 'n3',
    title: 'Supervised Learning Overview',
    content: `What is Supervised Learning?\n• A type of ML where the model is trained on labelled data.\n• The algorithm learns a mapping from inputs to outputs.\n\nKey Algorithms\n• Linear Regression, Logistic Regression, Decision Trees, SVMs, k-NN.\n\nEvaluation Metrics\n• Accuracy, Precision, Recall, F1 Score, ROC-AUC.`,
    subject_id: 'cs-ml',
    author_name: 'Dr. Anjali Sharma',
    author_role: 'teacher',
    author_avatar: '/avatars/anjali.svg',
    type: 'raw',
    ai_rating: 3.8,
    student_ratings: [4, 4, 3],
    keywords: ['supervised learning', 'regression', 'classification', 'accuracy', 'precision', 'recall'],
    important_questions: [
      {
        question: 'What is the key difference between classification and regression?',
        answer: 'Classification predicts discrete categorical labels, whereas regression predicts continuous numeric values.'
      }
    ],
    quiz: [
      {
        question: 'Which metric is the harmonic mean of precision and recall?',
        options: ['Accuracy', 'ROC-AUC', 'F1 Score', 'Mean Squared Error'],
        answer: 'F1 Score'
      }
    ],
    flashcards: [
      {
        front: 'Supervised Learning',
        back: 'Machine learning paradigm where models learn input-output mappings using labeled training examples.'
      },
      {
        front: 'Precision vs Recall',
        back: 'Precision = TP / (TP + FP) (correctness of positive calls); Recall = TP / (TP + FN) (coverage of actual positives).'
      }
    ],
    created_at: '2026-03-30T09:00:00Z',
  },
  {
    id: 'n4',
    title: 'Binary Trees & Traversals',
    content: `Binary Trees\n• A tree data structure where each node has at most two children.\n\nTraversal Methods\n• In-order (Left, Root, Right)\n• Pre-order (Root, Left, Right)\n• Post-order (Left, Right, Root)\n• Level-order (BFS using a queue)\n\nApplications\n• Expression evaluation, Huffman encoding, BSTs for searching.`,
    subject_id: 'cs-ds',
    author_name: 'Rahul Kumar',
    author_role: 'student',
    author_avatar: '/avatars/rahul.svg',
    type: 'raw',
    ai_rating: 3.5,
    student_ratings: [4, 5, 3, 4],
    keywords: ['binary tree', 'traversal', 'in-order', 'pre-order', 'post-order', 'BST'],
    important_questions: [
      {
        question: 'What is the traversal order of an In-Order traversal on a Binary Search Tree (BST)?',
        answer: 'An In-Order traversal (Left, Root, Right) on a BST always visits nodes in ascending sorted numerical order.'
      }
    ],
    quiz: [
      {
        question: 'Which tree traversal visits the root before its subtrees?',
        options: ['In-order', 'Pre-order', 'Post-order', 'Level-order'],
        answer: 'Pre-order'
      }
    ],
    flashcards: [
      {
        front: 'In-order Traversal',
        back: 'Traverse left subtree, visit current node, traverse right subtree. Produces sorted sequence in BST.'
      },
      {
        front: 'Breadth-First Search (BFS) on Trees',
        back: 'Level-by-level traversal implemented using a FIFO queue data structure.'
      }
    ],
    created_at: '2026-03-31T11:00:00Z',
  },
  {
    id: 'n5',
    title: 'Master Note — Artificial Intelligence',
    content: `🏆 MASTER NOTE — Artificial Intelligence\n\nThis note synthesises contributions from all teachers for the AI subject.\n\n1. Core Concepts\n• ANNs are computing systems inspired by biological neural networks.\n• Each artificial neuron receives inputs, applies weights, and passes through an activation function.\n• ANNs are suited for pattern recognition — image classification, NLP, forecasting.\n\n2. Perceptron & Architecture\n• Perceptron: simplest decision unit; combines weighted inputs.\n• Networks: Input Layer → Hidden Layers → Output Layer.\n• Stacking perceptrons enables complex decision boundaries.\n\n3. Backpropagation & Optimisation\n• Backpropagation computes gradients using the chain rule.\n• Gradient Descent minimises loss iteratively.\n• Popular optimisers: SGD, Adam, RMSProp.\n\n4. Activation Functions\n• Sigmoid: range (0, 1). Great for probability.\n• ReLU: max(0, x). Default for hidden layers.\n• Tanh: range (-1, 1). Zero-centred.\n\n5. Applications\n• Self-driving cars, medical imaging, language translation, recommendation engines.`,
    subject_id: 'cs-ai',
    author_name: 'MindMerge AI',
    author_role: 'teacher',
    author_avatar: '',
    type: 'master',
    ai_rating: 5,
    student_ratings: [5, 5, 5, 4, 5],
    keywords: ['neural networks', 'perceptron', 'activation function', 'backpropagation', 'gradient descent', 'AI', 'deep learning', 'optimisation'],
    important_questions: [
      {
        question: 'Explain how Backpropagation and Gradient Descent work together.',
        answer: 'Backpropagation computes the error gradient with respect to each weight using the chain rule, while Gradient Descent uses these calculated gradients to update weights in the direction that minimizes loss.'
      },
      {
        question: 'Why is the Adam optimizer widely favored over standard SGD?',
        answer: 'Adam combines adaptive learning rates for each parameter with momentum, allowing faster and more stable convergence on noisy or sparse objective landscapes.'
      }
    ],
    quiz: [
      {
        question: 'Which of the following is NOT a common activation function in deep networks?',
        options: ['ReLU', 'Sigmoid', 'Linear Regression', 'Tanh'],
        answer: 'Linear Regression'
      },
      {
        question: 'What is the primary mathematical foundation of Backpropagation?',
        options: ["Calculus Chain Rule", "Bayesian Probability", "Taylor Series Expansion", "Fourier Transform"],
        answer: 'Calculus Chain Rule'
      },
      {
        question: 'What is the output range of the Sigmoid activation function?',
        options: ['(-1, 1)', '(0, 1)', '[0, infinity)', '(-infinity, infinity)'],
        answer: '(0, 1)'
      }
    ],
    flashcards: [
      {
        front: 'Backpropagation',
        back: 'Calculates gradients of the objective loss function w.r.t weights by propagating error backward via the calculus chain rule.'
      },
      {
        front: 'Adam Optimizer',
        back: 'Adaptive Moment Estimation algorithm computing individual adaptive learning rates from first and second moments of the gradients.'
      },
      {
        front: 'Tanh vs Sigmoid',
        back: 'Tanh outputs (-1, 1) and is zero-centered, often leading to faster convergence than Sigmoid (0, 1) in hidden layers.'
      }
    ],
    created_at: '2026-03-31T18:00:00Z',
  },
];

// Initialize localStorage helpers for mock environment
function getStoredData<T>(key: string, defaultValue: T): T {
  const value = localStorage.getItem(key);
  if (!value) {
    setStoredData(key, defaultValue);
    return defaultValue;
  }
  try {
    return JSON.parse(value);
  } catch {
    return defaultValue;
  }
}

function setStoredData<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    // If localStorage quota is exceeded (e.g., large inline base64 PDFs), strip oversized inline pdf_data from cache
    if (key === 'mindmerge_db_notes' && Array.isArray(data)) {
      try {
        const compacted = data.map((item: any) => {
          if (typeof item?.pdf_data === 'string' && item.pdf_data.startsWith('data:') && item.pdf_data.length > 150_000) {
            const { pdf_data: _omitted, ...rest } = item;
            return rest;
          }
          return item;
        });
        localStorage.setItem(key, JSON.stringify(compacted));
        return;
      } catch {
        // Ignore secondary storage failure
      }
    }
    console.warn(`Failed to write ${key} to localStorage:`, err);
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(id: unknown): id is string {
  return typeof id === 'string' && UUID_REGEX.test(id);
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const PENDING_SYNC_KEY = 'mindmerge_pending_note_ids';

function getPendingNoteIds(): string[] {
  try {
    const raw = localStorage.getItem(PENDING_SYNC_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function addPendingNoteId(id: string) {
  try {
    const current = getPendingNoteIds();
    if (!current.includes(id)) {
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify([...current, id]));
    }
  } catch {}
}

function removePendingNoteId(id: string) {
  try {
    const filtered = getPendingNoteIds().filter((item) => item !== id);
    localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(filtered));
  } catch {}
}

// Emulate a subscription broker for Auth changes
type AuthChangeCallback = (event: string, session: any) => void;
const authListeners = new Set<AuthChangeCallback>();

// Build the mock database tables lazily in localStorage
const mockDb = {
  get profiles() { return getStoredData('mindmerge_db_profiles', DEFAULT_PROFILES); },
  set profiles(val) { setStoredData('mindmerge_db_profiles', val); },

  get notes() { return getStoredData('mindmerge_db_notes', DEFAULT_NOTES); },
  set notes(val) { setStoredData('mindmerge_db_notes', val); },

  get subjects() { return getStoredData('mindmerge_db_subjects', DEFAULT_SUBJECTS); },
  set subjects(val) { setStoredData('mindmerge_db_subjects', val); }
};

// Create a robust Mock client for local development
const mockSupabaseClient = {
  auth: {
    signUp: async ({ email, password, options }: any) => {
      const role = options?.data?.role || 'student';
      const name = options?.data?.name || email.split('@')[0];
      const avatar = options?.data?.avatar || `/avatars/${role === 'teacher' ? 'anjali' : 'rahul'}.svg`;

      const profiles = mockDb.profiles;
      const existingUser = profiles.find((p) => p.email === email);

      if (existingUser) {
        return { data: { user: null }, error: { message: 'User already exists' } };
      }

      const userId = `mock-user-${Date.now()}`;
      const newProfile = {
        id: userId,
        email,
        name,
        avatar,
        role,
        coins: role === 'teacher' ? 120 : 40,
        upload_count: 0,
        created_at: new Date().toISOString(),
      };

      profiles.push(newProfile);
      mockDb.profiles = profiles;

      const session = {
        user: {
          id: userId,
          email,
          user_metadata: { name, avatar, role },
        },
      };

      sessionStorage.setItem('mindmerge_mock_session', JSON.stringify(session));
      authListeners.forEach((l) => l('SIGNED_IN', session));

      return { data: { user: session.user, session }, error: null };
    },

    signInWithPassword: async ({ email, password }: any) => {
      const profiles = mockDb.profiles;
      const profile = profiles.find((p) => p.email === email);

      if (!profile) {
        return { data: { session: null }, error: { message: 'Invalid login credentials' } };
      }

      const session = {
        user: {
          id: profile.id,
          email: profile.email,
          user_metadata: {
            name: profile.name,
            avatar: profile.avatar,
            role: profile.role,
          },
        },
      };

      sessionStorage.setItem('mindmerge_mock_session', JSON.stringify(session));
      authListeners.forEach((l) => l('SIGNED_IN', session));

      return { data: { session, user: session.user }, error: null };
    },

    signOut: async () => {
      sessionStorage.removeItem('mindmerge_mock_session');
      localStorage.removeItem('mindmerge_mock_session');
      authListeners.forEach((l) => l('SIGNED_OUT', null));
      return { error: null };
    },

    getSession: async () => {
      const val = sessionStorage.getItem('mindmerge_mock_session');
      if (val) {
        try {
          const session = JSON.parse(val);
          // Sync with profile stats dynamically
          const profiles = mockDb.profiles;
          const profile = profiles.find((p) => p.id === session.user.id);
          if (profile) {
            session.user.user_metadata = {
              name: profile.name,
              avatar: profile.avatar,
              role: profile.role,
            };
          }
          return { data: { session }, error: null };
        } catch {
          return { data: { session: null }, error: null };
        }
      }
      return { data: { session: null }, error: null };
    },

    onAuthStateChange: (callback: AuthChangeCallback) => {
      authListeners.add(callback);
      // Trigger initial callback asynchronously to match real behavior
      setTimeout(async () => {
        const { data: { session } } = await mockSupabaseClient.auth.getSession();
        callback(session ? 'INITIAL_SESSION' : 'SIGNED_OUT', session);
      }, 0);

      return {
        data: {
          subscription: {
            unsubscribe: () => {
              authListeners.delete(callback);
            },
          },
        },
      };
    },
  },

  from: (table: string) => {
    let currentData = [...(mockDb as any)[table]];

    const builder = {
      data: currentData,
      error: null as any,

      select: function (columns: string = '*') {
        return this;
      },

      eq: function (column: string, value: any) {
        this.data = this.data.filter((item: any) => item[column] === value);
        return this;
      },

      order: function (column: string, { ascending = true } = {}) {
        this.data.sort((a: any, b: any) => {
          if (a[column] < b[column]) return ascending ? -1 : 1;
          if (a[column] > b[column]) return ascending ? 1 : -1;
          return 0;
        });
        return this;
      },

      insert: async function (rowOrRows: any) {
        const rows = Array.isArray(rowOrRows) ? rowOrRows : [rowOrRows];
        const newRows = rows.map((r: any) => ({
          ...r,
          id: r.id || `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          created_at: r.created_at || new Date().toISOString(),
        }));

        const allRows = [...(mockDb as any)[table], ...newRows];
        (mockDb as any)[table] = allRows;

        return { data: newRows, error: null };
      },

      update: async function (updates: any) {
        const filterIds = this.data.map((item: any) => item.id);
        const allRows = (mockDb as any)[table].map((item: any) => {
          if (filterIds.includes(item.id)) {
            return { ...item, ...updates };
          }
          return item;
        });
        (mockDb as any)[table] = allRows;

        return { data: updates, error: null };
      },

      upsert: async function (rowOrRows: any) {
        const rows = Array.isArray(rowOrRows) ? rowOrRows : [rowOrRows];
        const currentTable = (mockDb as any)[table];

        const updatedRows = rows.map((row: any) => {
          const index = currentTable.findIndex((item: any) => item.id === row.id || (row.email && item.email === row.email));
          if (index !== -1) {
            currentTable[index] = { ...currentTable[index], ...row };
            return currentTable[index];
          } else {
            const newRow = {
              ...row,
              id: row.id || `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              created_at: row.created_at || new Date().toISOString(),
            };
            currentTable.push(newRow);
            return newRow;
          }
        });

        (mockDb as any)[table] = currentTable;
        return { data: updatedRows, error: null };
      },

      delete: async function () {
        const filterIds = this.data.map((item: any) => item.id);
        const remainingRows = (mockDb as any)[table].filter((item: any) => !filterIds.includes(item.id));
        (mockDb as any)[table] = remainingRows;
        return { data: this.data, error: null };
      },

      single: async function () {
        return { data: this.data[0] || null, error: this.data[0] ? null : { message: 'No rows found' } };
      },

      then: function (onfulfilled: any) {
        return Promise.resolve({ data: this.data, error: this.error }).then(onfulfilled);
      }
    };

    return builder;
  }
};

// Clear legacy localStorage auth/stage keys so returning to the site after closing the browser starts signed out
if (typeof window !== 'undefined') {
  try {
    ['mindmerge_cached_user', 'mindmerge_cached_profile', 'mindmerge_mock_session', 'mindmerge_app_stage'].forEach((k) =>
      window.localStorage.removeItem(k)
    );
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const key = window.localStorage.key(i);
      if (key && /^sb-.*-auth-token/.test(key)) {
        window.localStorage.removeItem(key);
      }
    }
  } catch {}
}

// Create real client (tab-scoped sessionStorage so sessions do not persist across days/browser restarts) or use mock client
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : (mockSupabaseClient as any);

export { mockDb, mockSupabaseClient };

/**
 * Upload a PDF attachment to Supabase Storage (`note-attachments` bucket).
 * Falls back to the provided data URL if Storage is unconfigured, unauthenticated, or fails.
 */
export async function uploadNotePdfWithFallback(
  file: File,
  fallbackDataUrl?: string
): Promise<{ pdfData: string | undefined; uploadedToStorage: boolean; storageError?: string }> {
  if (!isSupabaseConfigured) {
    return {
      pdfData: fallbackDataUrl,
      uploadedToStorage: false,
      storageError: 'Supabase is not configured.',
    };
  }

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    if (!userId) {
      return {
        pdfData: fallbackDataUrl,
        uploadedToStorage: false,
        storageError: 'Sign in with a verified Supabase account to upload PDFs to cloud storage.',
      };
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${userId}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('note-attachments')
      .upload(storagePath, file, {
        contentType: file.type || 'application/pdf',
        upsert: false,
      });

    if (uploadError) {
      console.warn('⚠️ Supabase Storage upload failed, falling back to inline PDF:', uploadError.message);
      return {
        pdfData: fallbackDataUrl,
        uploadedToStorage: false,
        storageError: uploadError.message,
      };
    }

    const { data: publicUrlData } = supabase.storage
      .from('note-attachments')
      .getPublicUrl(storagePath);

    if (publicUrlData?.publicUrl) {
      return { pdfData: publicUrlData.publicUrl, uploadedToStorage: true };
    }

    return {
      pdfData: fallbackDataUrl,
      uploadedToStorage: false,
      storageError: 'Could not resolve public URL for uploaded PDF.',
    };
  } catch (err: any) {
    console.warn('⚠️ Error uploading PDF to Supabase Storage:', err);
    return {
      pdfData: fallbackDataUrl,
      uploadedToStorage: false,
      storageError: err?.message || 'Error uploading PDF to Supabase Storage.',
    };
  }
}

async function dataUrlToPdfFile(dataUrl: string, fileName: string): Promise<File | null> {
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return new File([blob], fileName || 'attachment.pdf', { type: 'application/pdf' });
  } catch {
    return null;
  }
}

async function tryInsertRemoteNote(preparedNote: any): Promise<{ data: any; error: any }> {
  let payload = { ...preparedNote };
  if (!isValidUuid(payload.id)) {
    delete payload.id;
  }

  let { data, error } = await supabase.from('notes').insert(payload).select();

  // Retry without optional JSONB columns if an older DB schema hasn't added them yet
  if (error && /column .* does not exist|schema cache/i.test(error.message || '')) {
    const {
      important_questions: _iq,
      quiz: _q,
      flashcards: _fc,
      ...legacyPayload
    } = payload;
    const retry = await supabase.from('notes').insert(legacyPayload).select();
    data = retry.data;
    error = retry.error;
  }

  return { data, error };
}

/**
 * Retries inserting any locally-saved notes that failed to sync remotely earlier.
 */
export async function syncPendingNotes(): Promise<void> {
  if (!isSupabaseConfigured) return;

  const pendingIds = getPendingNoteIds();
  if (pendingIds.length === 0) return;

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session?.user) return;

    const currentNotes = mockDb.notes;
    let updatedNotes = [...currentNotes];

    for (const pendingId of pendingIds) {
      const localNote = updatedNotes.find((n: any) => n.id === pendingId);
      if (!localNote) {
        removePendingNoteId(pendingId);
        continue;
      }

      let noteToSync: any = { ...localNote };
      if (
        typeof noteToSync.pdf_data === 'string' &&
        noteToSync.pdf_data.startsWith('data:')
      ) {
        const file = await dataUrlToPdfFile(noteToSync.pdf_data, noteToSync.pdf_name || 'attachment.pdf');
        if (file) {
          const uploaded = await uploadNotePdfWithFallback(file, noteToSync.pdf_data);
          if (uploaded.uploadedToStorage && uploaded.pdfData) {
            noteToSync = { ...noteToSync, pdf_data: uploaded.pdfData };
          }
        }
      }

      const { data, error } = await tryInsertRemoteNote(noteToSync);
      if (!error && data && data[0]) {
        removePendingNoteId(pendingId);
        updatedNotes = updatedNotes.map((n: any) => (n.id === pendingId ? data[0] : n));
      } else if (error?.code === '23505') {
        // Already exists remotely
        removePendingNoteId(pendingId);
      }
    }

    mockDb.notes = updatedNotes;
  } catch (err) {
    console.warn('⚠️ Pending notes sync skipped:', err);
  }
}

/**
 * Fetch notes with seamless fallback to localStorage / seeded defaults.
 * Preserves unsynced local notes so uploads are never wiped out on login/reload.
 */
export async function fetchNotesWithFallback(timeoutMs = 5000): Promise<{ data: any[]; isFallback: boolean }> {
  // If not configured, immediately use local mock database
  if (!isSupabaseConfigured) {
    return { data: mockDb.notes, isFallback: true };
  }

  try {
    await syncPendingNotes();

    const timeoutPromise = new Promise<{ data: null; error: Error }>((_, reject) =>
      setTimeout(() => reject(new Error('Supabase request timed out')), timeoutMs)
    );

    const queryPromise = supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false });

    const result = await Promise.race([queryPromise, timeoutPromise]) as any;

    if (result?.data && Array.isArray(result.data)) {
      const pendingIds = new Set(getPendingNoteIds());
      const remoteIds = new Set(result.data.map((r: any) => r.id));
      const unsyncedLocal = mockDb.notes.filter(
        (n: any) => pendingIds.has(n.id) && !remoteIds.has(n.id)
      );

      if (result.data.length > 0 || unsyncedLocal.length > 0) {
        const merged = [...unsyncedLocal, ...result.data];
        mockDb.notes = merged;
        return { data: merged, isFallback: false };
      }

      // Remote succeeded but returned 0 notes and no unsynced local notes; use seeded defaults
      console.warn('⚠️ Supabase returned 0 notes. Using seeded default notes.');
      return { data: mockDb.notes, isFallback: true };
    }

    throw new Error(result?.error?.message || 'Failed to fetch remote notes');
  } catch (err: any) {
    console.warn('⚠️ Supabase unreachable or timed out. Falling back to local offline storage:', err?.message || err);
    return { data: mockDb.notes, isFallback: true };
  }
}

/**
 * Inserts a note with local-first persistence and remote sync.
 */
export async function insertNoteWithFallback(dbNote: any): Promise<{ note: any; savedRemotely: boolean; dbError?: string }> {
  const noteId = isValidUuid(dbNote.id) ? dbNote.id : generateUuid();
  const preparedNote = {
    ...dbNote,
    id: noteId,
    created_at: dbNote.created_at || new Date().toISOString(),
  };

  // 1. Immediately persist locally & mark pending until remote confirms
  const currentNotes = mockDb.notes;
  mockDb.notes = [preparedNote, ...currentNotes.filter((n: any) => n.id !== noteId)];
  addPendingNoteId(noteId);

  // 2. Try remote sync if configured
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await tryInsertRemoteNote(preparedNote);
      if (!error && data && data[0]) {
        removePendingNoteId(noteId);
        const updatedLocal = mockDb.notes.map((n: any) => (n.id === noteId ? data[0] : n));
        mockDb.notes = updatedLocal;
        return { note: data[0], savedRemotely: true };
      }
      if (error) {
        console.warn('⚠️ Remote note insertion failed; note retained locally for sync:', error.message);
        return { note: preparedNote, savedRemotely: false, dbError: error.message };
      }
    } catch (err: any) {
      console.warn('⚠️ Remote note insertion failed; note saved in local storage only:', err);
      return { note: preparedNote, savedRemotely: false, dbError: err?.message || 'Remote database unreachable' };
    }
  }

  return { note: preparedNote, savedRemotely: false, dbError: 'Supabase is not configured.' };
}

/**
 * Updates a note with local-first persistence and remote sync.
 */
export async function updateNoteWithFallback(noteId: string, updates: any): Promise<void> {
  // 1. Update locally
  const currentNotes = mockDb.notes;
  mockDb.notes = currentNotes.map((n: any) => (n.id === noteId ? { ...n, ...updates } : n));

  // 2. Sync to Supabase
  if (isSupabaseConfigured && isValidUuid(noteId)) {
    try {
      const { error } = await supabase.from('notes').update(updates).eq('id', noteId);
      if (error) {
        console.warn('⚠️ Remote note update failed:', error.message);
      }
    } catch (err) {
      console.warn('⚠️ Remote note update failed; changes saved locally:', err);
    }
  }
}

/**
 * Updates user profile coins & upload counts with local-first persistence.
 */
export async function updateProfileWithFallback(profileId: string, updates: any): Promise<void> {
  // 1. Update locally
  const currentProfiles = mockDb.profiles;
  mockDb.profiles = currentProfiles.map((p: any) => (p.id === profileId ? { ...p, ...updates } : p));

  // 2. Sync to Supabase
  if (isSupabaseConfigured && isValidUuid(profileId)) {
    try {
      const { error } = await supabase.from('profiles').update(updates).eq('id', profileId);
      if (error) {
        console.warn('⚠️ Remote profile update failed:', error.message);
      }
    } catch (err) {
      console.warn('⚠️ Remote profile update failed; changes saved locally:', err);
    }
  }
}
