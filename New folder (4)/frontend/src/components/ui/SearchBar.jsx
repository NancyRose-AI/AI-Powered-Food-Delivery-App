import { Search } from 'lucide-react';
import VoiceAssistant from '../home/VoiceAssistant';

const SearchBar = ({ 
  query, 
  setQuery, 
  onSearch, 
  placeholder = "Search for food or restaurants...",
  className = "",
  children,
  onFocus
}) => {
  return (
    <div className={`relative w-full ${className}`}>
      <form onSubmit={onSearch} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={onFocus}
          placeholder={placeholder}
          className="w-full py-4 pl-12 pr-14 rounded-full border border-gray-700 bg-gray-900 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-600 transition-all"
        />
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center">
          <VoiceAssistant />
        </div>
      </form>
      {children}
    </div>
  );
};

export default SearchBar;
