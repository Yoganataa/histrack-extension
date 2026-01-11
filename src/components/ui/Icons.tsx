import {
  Users,
  Clock,
  Trash2,
  Search,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Play,
  Check,
  CheckSquare,
  Square,
  AlertTriangle,
  RefreshCw,
  X,
  Settings,
  Download,
  Upload,
  UserX,
  UserPlus
} from 'lucide-react';

export const Icons = {
  Collection: Users,
  History: Clock,
  
  // Actions
  Delete: Trash2,
  Search,
  Back: ChevronLeft,
  Down: ChevronDown,
  Up: ChevronUp,
  Refresh: RefreshCw,
  Close: X,
  Settings,
  Export: Download,
  Import: Upload,

  // Status/Feedback
  Check,
  CheckSquare,
  Uncheck: Square,
  Warning: AlertTriangle,
  
  // Logic
  Added: UserPlus,
  Removed: UserX,
  Scrape: Play
};