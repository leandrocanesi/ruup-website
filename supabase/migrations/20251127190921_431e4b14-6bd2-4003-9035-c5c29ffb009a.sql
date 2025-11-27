-- Criar política RLS para permitir que admin users possam deletar respostas da pesquisa de validação
CREATE POLICY "Admin users can delete validation survey responses"
ON validation_survey_responses
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM admin_users
    WHERE admin_users.user_id = auth.uid()
  )
);