-- Create enum types for expenses and revenues
CREATE TYPE expense_category AS ENUM (
  'Contabilidade',
  'Plataformas',
  'Encargos',
  'Pró-labore',
  'Marketing',
  'Terceirizados',
  'Planejado',
  'Lucro'
);

CREATE TYPE expense_recurrence AS ENUM (
  'Mensal',
  'Parcelado',
  'Único',
  'Anual'
);

CREATE TYPE financial_status AS ENUM (
  'Planejado',
  'Pago'
);

-- Create clients table
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cnpj TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create expenses table
CREATE TABLE public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  due_date DATE NOT NULL,
  payment_date DATE,
  amount DECIMAL(15, 2) NOT NULL,
  description TEXT NOT NULL,
  recurrence expense_recurrence NOT NULL,
  category expense_category NOT NULL,
  receipt_url TEXT,
  status financial_status NOT NULL DEFAULT 'Planejado',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create revenues table
CREATE TABLE public.revenues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  due_date DATE NOT NULL,
  payment_date DATE,
  invoice_date DATE,
  amount DECIMAL(15, 2) NOT NULL,
  client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE NOT NULL,
  project TEXT NOT NULL,
  installment TEXT,
  status financial_status NOT NULL DEFAULT 'Planejado',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenues ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for clients (admin only)
CREATE POLICY "Admin users can view clients"
  ON public.clients FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can insert clients"
  ON public.clients FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can update clients"
  ON public.clients FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can delete clients"
  ON public.clients FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

-- Create RLS policies for expenses (admin only)
CREATE POLICY "Admin users can view expenses"
  ON public.expenses FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can insert expenses"
  ON public.expenses FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can update expenses"
  ON public.expenses FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can delete expenses"
  ON public.expenses FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

-- Create RLS policies for revenues (admin only)
CREATE POLICY "Admin users can view revenues"
  ON public.revenues FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can insert revenues"
  ON public.revenues FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can update revenues"
  ON public.revenues FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can delete revenues"
  ON public.revenues FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create triggers for updated_at
CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_revenues_updated_at
  BEFORE UPDATE ON public.revenues
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert initial clients
INSERT INTO public.clients (name, cnpj) VALUES
  ('Motivarte', NULL),
  ('Ginga', NULL),
  ('TEAlliance', NULL);

-- Insert historical expenses data
INSERT INTO public.expenses (due_date, payment_date, amount, description, recurrence, category, receipt_url, status) VALUES
  ('2024-11-04', '2024-11-04', 189.00, 'Contabilizei', 'Mensal', 'Contabilidade', 'https://drive.google.com/open?id=1aCOVxgJ9kyKDlfI1rkZ5elAC-2jsqQj1', 'Pago'),
  ('2024-11-19', '2024-11-19', 50.00, 'Google', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=1-BFvAKaqFUjZPmxRAwGnZ6btaJxFC1a4', 'Pago'),
  ('2024-12-13', '2024-12-13', 189.00, 'Contabilizei', 'Mensal', 'Contabilidade', 'https://drive.google.com/file/d/1iTH0JbL09ExKMFXfmMzn9k0iiIrC7gqV/view?usp=drive_link', 'Pago'),
  ('2024-12-13', '2024-12-13', 40.00, 'Google', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=1hEKy9B-7cxJZrCLZe0nsDm7v3MSReOMW', 'Pago'),
  ('2025-01-05', '2025-01-05', 189.00, 'Contabilizei', 'Mensal', 'Contabilidade', 'https://drive.google.com/open?id=157TQ7JxgpTNPcqb3zYmHBvgQ48e7qx5W', 'Pago'),
  ('2025-01-20', '2025-01-20', 465.96, 'DARF INSS', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=12DhgsB8W9xmqi3jhhOYHUKr_EOTvVF3r', 'Pago'),
  ('2025-02-07', '2025-02-07', 89.11, 'Google', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=18JHXyD6JqhbypSYRK1HB5At_qJiD8YSg', 'Pago'),
  ('2025-02-07', '2025-02-07', 228.00, 'Contabilizei', 'Mensal', 'Contabilidade', NULL, 'Pago'),
  ('2025-02-17', '2025-02-17', 180.00, 'DAS SIMPLES', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=11x_P5zi-7Qs0qxke6fEUPeJ42IwqZYfm', 'Pago'),
  ('2025-02-17', '2025-02-17', 500.94, 'DARF INSS', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1f6AX1xTJN3LDLuBOHiWzOC_Qsb7_tw32', 'Pago'),
  ('2025-03-14', '2025-03-14', 180.00, 'DAS SIMPLES', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1kD1JpeK_A_CvWTv71_cdiekpH8tHkVuF', 'Pago'),
  ('2025-03-14', '2025-03-14', 500.94, 'DARF INSS', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1gFfaIRWSDAqdpUOYhjF668OncPRvHQAI', 'Pago'),
  ('2025-03-14', '2025-03-14', 500.94, 'DARF INSS - Duplicidade', 'Mensal', 'Encargos', NULL, 'Pago'),
  ('2025-03-14', '2025-03-14', 1427.00, 'Contabilizei + Alteração contratual', 'Mensal', 'Contabilidade', 'https://drive.google.com/open?id=1Es2XCik16dsOx4jAlNM5yjJpyDUgPMeq', 'Pago'),
  ('2025-04-04', '2025-04-04', 84.00, 'Google', 'Mensal', 'Plataformas', 'https://drive.google.com/file/d/1BnlJccei_FJtm_oiNvp_L4qv4COXO-nW/view?usp=drive_link', 'Pago'),
  ('2025-04-05', '2025-04-05', 228.00, 'Contabilizei', 'Mensal', 'Contabilidade', 'https://drive.google.com/open?id=1ydC3JtrrivY6XCkw6xnlLDmgoA-6KX8k', 'Pago'),
  ('2025-04-04', '2025-04-04', 1351.02, 'Pró-labore Leandro', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=107OoMJrk9ZwM9rph6xw6D4SoSwGzCSOE', 'Pago'),
  ('2025-04-04', '2025-04-04', 1351.02, 'Pró-labore Fernando', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1LochOjWl9JfssiMrnKUZA8QWpRs480El', 'Pago'),
  ('2025-04-04', '2025-04-04', 1351.02, 'Pró-labore Gabriella', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1TbWi8dHpnmTSdFSRAEYsdMIRXHYyoEPt', 'Pago'),
  ('2025-04-28', '2025-04-28', 1738.65, 'DAS SIMPLES', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1VDF6kPtJdhhO6oN_l00LmA-FbyLPSUAC', 'Pago'),
  ('2025-04-05', NULL, 500.94, 'DARF INSS', 'Mensal', 'Encargos', NULL, 'Pago'),
  ('2025-04-05', '2025-04-05', 2030.00, 'Identidade visual 1/2', 'Parcelado', 'Marketing', 'https://drive.google.com/open?id=1YqER8SYL4jRM2cFY_KlgNn-RGooNJ_ip', 'Pago'),
  ('2025-04-28', '2025-04-28', 1256.68, 'Pró-labore Dez/24 Leandro', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=12pfx6BqhhtMCTFJ9eQUR5_R8AyHUDZdy', 'Pago'),
  ('2025-04-28', '2025-04-28', 1256.68, 'Pró-labore Dez/24 Fernando', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=12WGCOXvbld8uv26QidwwtlmWFKzgz4xr', 'Pago'),
  ('2025-04-28', '2025-04-28', 1256.68, 'Pró-labore Dez/24 Gabriella', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1rZA5JrbwDrgB0_XcJ8EUN6T1mmk0YM46', 'Pago'),
  ('2025-04-28', '2025-04-28', 1351.02, 'Pró-labore Jan/25 Leandro', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1Z9D0rkPFNWvGKdLkCsFh8cOzP3bxtEAL', 'Pago'),
  ('2025-04-28', '2025-04-28', 1351.02, 'Pró-labore Jan/25 Fernando', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1WgeCUBgtaParTfhG-5ok19It_IrRYfnl', 'Pago'),
  ('2025-04-28', '2025-04-28', 1351.02, 'Pró-labore Jan/25 Gabriella', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1SeHA3J6MePvWPNcwpHMNSquNpoWMoyx_', 'Pago'),
  ('2025-05-05', NULL, 2030.00, 'Identidade visual 2/2', 'Parcelado', 'Planejado', NULL, 'Planejado'),
  ('2025-05-06', '2025-05-06', 332.80, 'Contabilizei', 'Mensal', 'Contabilidade', 'https://drive.google.com/open?id=1lbCdCZQ1l_emiNNDn--RIhpeR2TiEi6j', 'Pago'),
  ('2025-05-06', '2025-05-06', 84.00, 'Google', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=1y6W4D7sF_VH0sfllaCszWxpQ8x_v-1K2', 'Pago'),
  ('2025-05-09', '2025-05-09', 1351.00, 'Pró-labore Abr/25 Leandro', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1PgKop1Yrim88q1bQt7Dxae9K7xVNJ9Up', 'Pago'),
  ('2025-05-09', '2025-05-09', 1351.00, 'Pró-labore Abr/25 Fernando', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1G9QS_OFZneAGtaOpXK2zOYabX_Bnxpjl', 'Pago'),
  ('2025-05-09', '2025-05-09', 1351.00, 'Pró-labore Abr/25 Gabriella', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1Nk-IleAkaQZy4I5Ba1qwqkiYBP-9zzhs', 'Pago'),
  ('2025-05-09', '2025-05-09', 167.00, 'Lucro Leandro - Valor excedente transferido como pró-labore por engano', 'Único', 'Lucro', NULL, 'Pago'),
  ('2025-05-09', '2025-05-09', 167.00, 'Lucro Fernando - Valor excedente transferido como pró-labore por engano', 'Único', 'Lucro', NULL, 'Pago'),
  ('2025-05-09', '2025-05-09', 167.00, 'Lucro Gabriella - Valor excedente transferido como pró-labore por engano', 'Único', 'Lucro', NULL, 'Pago'),
  ('2025-05-09', '2025-05-09', 1351.00, 'Pró-labore Fev/25 Leandro', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1c8RHXg8vLwK_h0aH0_isnsOcB3x1-MZM', 'Pago'),
  ('2025-05-09', '2025-05-09', 1351.00, 'Pró-labore Fev/25 Fernando', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1DW4rKkpH3PWQu8TocIYSbIsdhA6ETi_B', 'Pago'),
  ('2025-05-09', '2025-05-09', 1351.00, 'Pró-labore Fev/25 Gabriella', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1bG33twRiMzCwnlQOZLD05OdXCf6zPvKW', 'Pago'),
  ('2025-05-15', '2025-05-15', 1080.00, 'DAS SIMPLES', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1W7EkNA6Xak8b_zD4mlAFa2EpG9xX9dzf', 'Pago'),
  ('2025-05-15', '2025-05-15', 500.94, 'DARF INSS', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1bKQ8prsWnTeb7k8JST5es_F6bNZs_NT2', 'Pago'),
  ('2025-06-05', '2025-06-05', 84.00, 'Google', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=167GHfgW3jDSzeZkZqa7E8vZCLQwpYlfL', 'Pago'),
  ('2025-06-07', '2025-06-07', 1351.02, 'Pró-labore Leandro', 'Mensal', 'Pró-labore', 'https://drive.google.com/file/d/1B8p-OoiTOa50lmmhLh-h-clct1-Zod5w/view?usp=drive_link', 'Pago'),
  ('2025-06-07', '2025-06-07', 1351.02, 'Pró-labore Fernando', 'Mensal', 'Pró-labore', 'https://drive.google.com/file/d/1L8AJq10pHlcH0BIRPUwtVNZymbqPb4dQ/view?usp=drive_link', 'Pago'),
  ('2025-06-07', '2025-06-07', 1351.02, 'Pró-labore Gabriella', 'Mensal', 'Pró-labore', 'https://drive.google.com/file/d/1wgsI8A_cJWHNq_225d3av3-Ljbl1ReME/view?usp=drive_link', 'Pago'),
  ('2025-06-15', '2025-06-15', 1412.99, 'DAS SIMPLES', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1fvadYHu65jtdFODP02oaU0FArHpwbrz2', 'Pago'),
  ('2025-06-15', '2025-06-15', 500.94, 'DARF INSS', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1FeoqrUQcP068OC7fjBdqeJQge_9usokS', 'Pago'),
  ('2025-07-03', '2025-07-03', 228.00, 'Contabilizei', 'Mensal', 'Contabilidade', 'https://drive.google.com/open?id=1uuTKJQ9qnwfepYTqFcuC3VXX0kHqP752', 'Pago'),
  ('2025-07-05', '2025-07-05', 84.00, 'Google', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=1I28uV2c2DpCz2oGItCOUz_Pg0JD3Q9mE', 'Pago'),
  ('2025-07-07', NULL, 1351.02, 'Pró-labore Leandro', 'Mensal', 'Planejado', NULL, 'Planejado'),
  ('2025-07-07', '2025-07-07', 1351.02, 'Pró-labore Fernando', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1jyOp1Zunky_OnyvzJM13uAd8rv6J6Tvv', 'Pago'),
  ('2025-07-07', '2025-07-07', 1351.02, 'Pró-labore Gabriella', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1w_3Rn5txNEnFyuJTHEN4KnGycJ31ZTy9', 'Pago'),
  ('2025-07-10', '2025-07-10', 48.86, 'Taxa de Fiscalização de Estabelecimentos', 'Anual', 'Encargos', 'https://drive.google.com/open?id=1GI9mAOesvqw7Go4i14Dx4imhXDH3Mh-D', 'Pago'),
  ('2025-07-15', '2025-07-15', 180.00, 'DAS SIMPLES', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=10zp1IYsjfv_sIo3SqYfyGzsSx_mN2GOn', 'Pago'),
  ('2025-07-15', '2025-07-15', 333.96, 'DARF INSS', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1vNjweQbFtEc4ychwdusSh8e224aeqExP', 'Pago'),
  ('2025-08-03', '2025-08-03', 189.00, 'Contabilizei', 'Mensal', 'Contabilidade', 'https://drive.google.com/open?id=1QDSW2Ecnhs3Smm7biSGM6drlVYXVdrIU', 'Pago'),
  ('2025-08-05', '2025-08-05', 84.00, 'Google', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=13OqfExI0rpQ89XY4-N0Fk_IpftJzGsnb', 'Pago'),
  ('2025-08-05', '2025-08-05', 119.56, 'Chat GPT', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=1A4q5HHkSnqndjW03yjpRsfzLXK_cl2oQ', 'Pago'),
  ('2025-08-07', '2025-08-07', 1351.02, 'Pró-labore Fernando', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1ibpCtcRkRosMaJGUMFloenTq89_Aw_W-', 'Pago'),
  ('2025-08-07', '2025-08-07', 1351.02, 'Pró-labore Gabriella', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=11MaCRPhgWp9sHWp6ovN0Vc42UZFcjj6N', 'Pago'),
  ('2025-08-15', NULL, 0.00, 'DAS SIMPLES', 'Mensal', 'Encargos', NULL, 'Pago'),
  ('2025-08-15', '2025-08-15', 333.96, 'DARF INSS', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=13-p0Lh6ghTcS70thd4d0XwGXN14jBgcc', 'Pago'),
  ('2025-08-30', '2025-08-30', 11000.00, 'Lucro Fernando - Valor referente a serviço prestado Ginga', 'Único', 'Lucro', NULL, 'Pago'),
  ('2025-09-03', '2025-09-03', 189.00, 'Contabilizei', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=10a4ZdgpZyTbSrab_7PNaaucyJ7BT8IiH', 'Pago'),
  ('2025-09-05', '2025-09-05', 84.00, 'Google', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=1Hu39p5SpRYOxqWejAeFIpp39AKlU0EWk', 'Pago'),
  ('2025-09-05', '2025-09-05', 117.10, 'Chat GPT', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=1UUWSoAsHitnxVWeG_is2l8Yxo-CpLnXb', 'Pago'),
  ('2025-09-05', '2025-09-05', 147.54, 'Lovable', 'Mensal', 'Plataformas', 'https://drive.google.com/open?id=1Iv1nG676u1uRibt7pXPbsjrWfcQGfgKO', 'Pago'),
  ('2025-09-07', '2025-09-07', 1351.02, 'Pró-labore Fernando', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1XZj6kzJqfiFVc_Hk5mCEElLOs6eszhfR', 'Pago'),
  ('2025-09-07', '2025-09-07', 1351.02, 'Pró-labore Gabriella', 'Mensal', 'Pró-labore', 'https://drive.google.com/open?id=1hUovZbseG5RDJ3Y8SccFv412P40zKox-', 'Pago'),
  ('2025-09-16', '2025-09-16', 0.90, 'Boleto de cobrança', 'Único', 'Encargos', NULL, 'Pago'),
  ('2025-09-15', NULL, 0.00, 'DAS SIMPLES', 'Mensal', 'Encargos', NULL, 'Pago'),
  ('2025-09-15', '2025-09-15', 333.96, 'DARF INSS', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1-13jb4khHjhMg-namRub7PtnOWHE8KLv', 'Pago'),
  ('2025-09-16', NULL, 1000.00, 'Comissão Layla (8%) (01/04)', 'Mensal', 'Terceirizados', NULL, 'Planejado'),
  ('2025-10-07', '2025-10-07', 430.96, 'Tx Junta Comercial', 'Mensal', 'Encargos', 'https://drive.google.com/open?id=1KgDhF9wIAzW5Yhef6pGvCnjG1YRN5kOw', 'Pago'),
  ('2025-10-10', NULL, 10000.00, 'Desenvolvedores (01/03)', 'Mensal', 'Planejado', NULL, 'Planejado');

-- Insert historical revenues data
WITH client_ids AS (
  SELECT id, name FROM public.clients
)
INSERT INTO public.revenues (payment_date, invoice_date, amount, client_id, project, installment, due_date, status) 
SELECT 
  payment_date::date,
  invoice_date::date,
  amount::decimal,
  c.id,
  project,
  installment,
  COALESCE(payment_date::date, due_date::date),
  CASE WHEN payment_date IS NOT NULL THEN 'Pago'::financial_status ELSE 'Planejado'::financial_status END
FROM (VALUES
  ('2024-11-05', NULL, 12500.00, 'Motivarte', 'Votorantim Q1', '01/01', '2024-11-05'),
  ('2024-12-05', NULL, 0.00, 'Motivarte', '', '', '2024-12-05'),
  ('2025-01-30', NULL, 3000.00, 'Motivarte', 'Inpasa Sinop e Balsas Q2 e 3', '01/04', '2025-01-30'),
  ('2025-02-28', NULL, 3000.00, 'Motivarte', 'Inpasa Sinop e Balsas Q2 e 3', '02/04', '2025-02-28'),
  ('2025-04-05', NULL, 9000.00, 'Ginga', 'Mercado Livre', '01/12', '2025-04-05'),
  ('2025-03-30', NULL, 3000.00, 'Motivarte', 'Inpasa Sinop e Balsas Q2 e 3', '03/04', '2025-03-30'),
  ('2025-04-05', NULL, 9000.00, 'Ginga', 'Mercado Livre', '02/12', '2025-04-05'),
  ('2025-04-30', NULL, 3000.00, 'Motivarte', 'Inpasa Sinop e Balsas Q2 e 3', '04/04', '2025-04-30'),
  ('2025-05-05', NULL, 9000.00, 'Ginga', 'Mercado Livre', '03/12', '2025-05-05'),
  ('2025-05-26', NULL, 6000.00, 'Ginga', 'Friboi', '01/02', '2025-05-26'),
  ('2025-05-30', NULL, 3000.00, 'Motivarte', 'Alta Mogiana', '01/02', '2025-05-30'),
  ('2025-06-26', NULL, 6000.00, 'Ginga', 'Friboi', '02/02', '2025-06-26'),
  ('2025-06-30', NULL, 3000.00, 'Motivarte', 'Alta Mogiana', '02/02', '2025-06-30'),
  ('2025-06-05', NULL, 20549.99, 'Ginga', 'Mercado Livre', '04/12', '2025-06-05'),
  (NULL, NULL, 12500.00, 'TEAlliance', 'TEAlliance', '01/04', '2025-09-15'),
  (NULL, NULL, 17500.00, 'TEAlliance', 'TEAlliance', '02/04', '2025-10-15'),
  (NULL, NULL, 17500.00, 'TEAlliance', 'TEAlliance', '03/04', '2025-11-15'),
  (NULL, NULL, 17500.00, 'TEAlliance', 'TEAlliance', '04/04', '2025-12-15')
) AS v(payment_date, invoice_date, amount, client_name, project, installment, due_date)
JOIN client_ids c ON c.name = v.client_name
WHERE v.amount > 0;