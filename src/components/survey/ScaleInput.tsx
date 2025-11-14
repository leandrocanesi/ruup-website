import { cn } from "@/lib/utils";

interface ScaleInputProps {
  value: number;
  onChange: (value: number) => void;
  error?: string;
}

export const ScaleInput = ({ value, onChange, error }: ScaleInputProps) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-2">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onChange(num)}
            className={cn(
              "w-12 h-12 rounded-lg border-2 font-semibold transition-all",
              "hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary",
              value === num
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-foreground border-border hover:border-primary"
            )}
          >
            {num}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground px-1">
        <span>Nenhum impacto</span>
        <span>Impacto crítico</span>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};
