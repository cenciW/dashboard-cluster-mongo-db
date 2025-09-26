"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Log } from "@/types";
import { logsApi } from "@/services/api";
import { Plus, Edit, Loader2 } from "lucide-react";

const logSchema = z.object({
  message: z.string().min(1, "Mensagem é obrigatória"),
  level: z.enum(["info", "warn", "error", "debug"]),
  source: z.string().optional(),
  metadata: z.string().optional(),
});

type LogFormData = z.infer<typeof logSchema>;

interface LogFormProps {
  log?: Log;
  onSuccess: () => void;
  trigger?: React.ReactNode;
}

export function LogForm({ log, onSuccess, trigger }: LogFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const isEditing = !!log;

  const form = useForm<LogFormData>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      message: log?.message || "",
      level: log?.level || "info",
      source: log?.source || "",
      metadata: log?.metadata ? JSON.stringify(log.metadata, null, 2) : "",
    },
  });

  const onSubmit = async (data: LogFormData) => {
    setLoading(true);
    try {
      const logData = {
        ...data,
        metadata: data.metadata ? JSON.parse(data.metadata) : undefined,
      };

      if (isEditing && log) {
        await logsApi.updateLog(log.id, logData);
      } else {
        await logsApi.createLog(logData);
      }

      setOpen(false);
      form.reset();
      onSuccess();
    } catch (error) {
      console.error("Erro ao salvar log:", error);
    } finally {
      setLoading(false);
    }
  };

  const defaultTrigger = (
    <Button size="sm">
      {isEditing ? (
        <>
          <Edit className="w-4 h-4 mr-2" />
          Editar
        </>
      ) : (
        <>
          <Plus className="w-4 h-4 mr-2" />
          Novo Log
        </>
      )}
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Log" : "Criar Novo Log"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Edite as informações do log abaixo."
              : "Preencha as informações para criar um novo log."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mensagem</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Digite a mensagem do log..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="level"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nível</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o nível" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="debug">Debug</SelectItem>
                      <SelectItem value="info">Informação</SelectItem>
                      <SelectItem value="warn">Aviso</SelectItem>
                      <SelectItem value="error">Erro</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="source"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Origem</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ex: api, banco, autenticação..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Origem ou componente que gerou o log (opcional)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="metadata"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Metadados</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='{"userId": 123, "action": "entrar"}'
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    JSON com informações adicionais (opcional)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? "Salvar" : "Criar"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
