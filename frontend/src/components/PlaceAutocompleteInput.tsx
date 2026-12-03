import React, { useEffect, useState } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { getMapProvider, MapCoordinates, PlaceSuggestion } from '../services/map/mapProviderFactory';

interface PlaceAutocompleteInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  onSelectPlace: (suggestion: PlaceSuggestion) => void;
  proximity?: MapCoordinates | null;
  rightSlot?: React.ReactNode;
}

export const PlaceAutocompleteInput: React.FC<PlaceAutocompleteInputProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  onSelectPlace,
  proximity,
  rightSlot,
}) => {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed.length < 3 || !open) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await getMapProvider().searchPlaces(trimmed, proximity || undefined);
        setSuggestions(results);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [value, open, proximity]);

  return (
    <div className="relative">
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#77716A]">
        {label}
      </label>
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77716A]" />
          <input
            type="text"
            value={value}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              onChangeText(e.target.value);
              setOpen(true);
            }}
            placeholder={placeholder}
            className="input-field pl-9 pr-8"
          />
          {searching && (
            <Loader2 className="absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#E87532]" />
          )}
        </div>
        {rightSlot}
      </div>

      {open && suggestions.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-[#E5DDD1] bg-[#FFFDF8] shadow-lg">
          {suggestions.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  onSelectPlace(item);
                  setOpen(false);
                  setSuggestions([]);
                }}
                className="flex w-full flex-col items-start border-b border-[#E5DDD1]/60 px-3.5 py-2.5 text-left transition-colors last:border-b-0 hover:bg-[#F5F0E6]"
              >
                <span className="text-sm font-medium text-[#242321]">{item.label}</span>
                {item.subLabel && (
                  <span className="text-xs text-[#77716A]">{item.subLabel}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
