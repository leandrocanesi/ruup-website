import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Play, RefreshCw } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  audio_filename: string | null;
  created_at: string;
}

export const LeadsTable = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setLeads(data || []);
    } catch (error: any) {
      toast({
        title: "Erro ao carregar leads",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleDownloadAudio = async (filename: string) => {
    try {
      const { data, error } = await supabase.storage
        .from("lead-audios")
        .download(filename);

      if (error) {
        throw error;
      }

      // Create download link
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error: any) {
      toast({
        title: "Erro ao baixar áudio",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handlePlayAudio = async (filename: string) => {
    try {
      const { data, error } = await supabase.storage
        .from("lead-audios")
        .download(filename);

      if (error) {
        throw error;
      }

      const url = URL.createObjectURL(data);
      const audio = new Audio(url);
      audio.play();
    } catch (error: any) {
      toast({
        title: "Erro ao reproduzir áudio",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <RefreshCw className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-white/80">
          Total de leads: <span className="font-semibold">{leads.length}</span>
        </p>
        <Button
          onClick={fetchLeads}
          variant="outline"
          size="sm"
          className="border-white/30 text-white hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Atualizar
        </Button>
      </div>

      <div className="bg-white/5 rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-white/5">
              <TableHead className="text-white font-semibold">Nome</TableHead>
              <TableHead className="text-white font-semibold">E-mail</TableHead>
              <TableHead className="text-white font-semibold">Telefone</TableHead>
              <TableHead className="text-white font-semibold">Empresa</TableHead>
              <TableHead className="text-white font-semibold">Mensagem</TableHead>
              <TableHead className="text-white font-semibold">Áudio</TableHead>
              <TableHead className="text-white font-semibold">Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-white/70 py-8">
                  Nenhum lead encontrado
                </TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => (
                <TableRow
                  key={lead.id}
                  className="border-white/10 hover:bg-white/5"
                >
                  <TableCell className="text-white font-medium">
                    {lead.name}
                  </TableCell>
                  <TableCell className="text-white/90">{lead.email}</TableCell>
                  <TableCell className="text-white/90">{lead.phone}</TableCell>
                  <TableCell className="text-white/90">{lead.company}</TableCell>
                  <TableCell className="text-white/90 max-w-xs">
                    <div className="truncate" title={lead.message}>
                      {lead.message}
                    </div>
                  </TableCell>
                  <TableCell>
                    {lead.audio_filename ? (
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handlePlayAudio(lead.audio_filename!)}
                          size="sm"
                          variant="outline"
                          className="border-white/30 text-white hover:bg-white/10 p-2"
                        >
                          <Play className="h-3 w-3" />
                        </Button>
                        <Button
                          onClick={() => handleDownloadAudio(lead.audio_filename!)}
                          size="sm"
                          variant="outline"
                          className="border-white/30 text-white hover:bg-white/10 p-2"
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <Badge variant="secondary" className="bg-white/20 text-white/80">
                        Sem áudio
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-white/90">
                    {formatDistanceToNow(new Date(lead.created_at), {
                      addSuffix: true,
                      locale: ptBR,
                    })}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};