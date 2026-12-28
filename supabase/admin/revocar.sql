-- Cambia USUARIO. Después aplica el bloqueo (ban) descrito en el documento.
update profiles set disabled_at = now() where username = 'USUARIO';
delete from household_invites where used_at is null and household_id = (select household_id from profiles where username = 'USUARIO');
delete from auth.sessions where user_id = (select id from profiles where username = 'USUARIO');
