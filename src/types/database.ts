export type Profile = {
  id: string
  name: string
  email: string
  created_at: string
}

export type SavingsRecord = {
  id: string
  user_id: string
  number: number
  amount: number
  is_completed: boolean
  completed_at: string | null
}

export type SavingsAction = 'saved' | 'undone' | 'reset'

export type SavingsActivity = {
  id: string
  user_id: string
  number: number | null
  action: SavingsAction
  total_after: number
  created_at: string
}

export type RpcMutationResult = {
  status: 'saved' | 'already_saved' | 'undone' | 'already_pending' | 'reset'
  number: number | null
  total_after: number
  completed_count: number
  completed_at: string | null
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: {
          id: string
          name?: string
          email: string
          created_at?: string
        }
        Update: {
          name?: string
          email?: string
        }
        Relationships: []
      }
      savings_records: {
        Row: SavingsRecord
        Insert: {
          id?: string
          user_id: string
          number: number
          amount: number
          is_completed?: boolean
          completed_at?: string | null
        }
        Update: {
          is_completed?: boolean
          completed_at?: string | null
        }
        Relationships: []
      }
      savings_activity: {
        Row: SavingsActivity
        Insert: {
          id?: string
          user_id: string
          number: number | null
          action: SavingsAction
          total_after: number
          created_at?: string
        }
        Update: {
          [_ in never]: never
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      save_number: {
        Args: { p_number: number }
        Returns: RpcMutationResult
      }
      undo_number: {
        Args: { p_number: number }
        Returns: RpcMutationResult
      }
      reset_progress: {
        Args: { p_confirmation: string }
        Returns: RpcMutationResult
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
