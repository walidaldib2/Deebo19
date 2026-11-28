-- Import legacy device audit history into the team workspace.
-- Apply after 202611250010_audited_user_admin_actions.sql.
alter table public.deeb_audit_logs
  add column if not exists actor_label text;

create or replace function public.deeb_import_audit_log(p_mutation jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_org uuid;
  v_device text := p_mutation->>'device_id';
  v_org_input uuid := nullif(p_mutation->>'org_id','')::uuid;
  v_mid text := p_mutation->>'mutation_id';
  v_log jsonb := p_mutation->'snapshot'->'audit_log';
  v_id text;
  v_branch text := nullif(p_mutation->>'branch_id','');
  v_existing public.deeb_audit_logs%rowtype;
begin
  if v_user is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  v_id := coalesce(v_log->>'id','');
  if coalesce(v_mid,'')='' or v_id='' or coalesce(jsonb_typeof(v_log),'')<>'object'
     or coalesce(p_mutation->>'record_id','')<>v_id
     or coalesce(v_log->>'action','')='' then
    raise exception 'invalid_audit_import' using errcode='22023';
  end if;

  select p.org_id into v_org from public.deeb_profiles p
   where p.user_id=v_user and p.is_active=true;
  if v_org is null or v_org<>v_org_input then
    raise exception 'organization_access_denied' using errcode='42501';
  end if;
  if not exists(select 1 from public.deeb_devices d
    where d.id=v_device and d.org_id=v_org and d.user_id=v_user and d.revoked_at is null) then
    raise exception 'device_not_enrolled_or_revoked' using errcode='42501';
  end if;
  if not public.deeb_can_access_branch(v_branch) then
    raise exception 'branch_access_denied' using errcode='42501';
  end if;

  select * into v_existing from public.deeb_audit_logs where id=v_id;
  if found then
    if v_existing.org_id<>v_org then
      raise exception 'audit_id_belongs_to_another_organization' using errcode='23505';
    end if;
    update public.deeb_audit_logs
       set actor_label=coalesce(actor_label,coalesce(nullif(v_log->>'actor',''),'مستخدم الجهاز'))
     where id=v_id and org_id=v_org;
    return jsonb_build_object('ok',true,'duplicate',true,'audit_id',v_id);
  end if;

  insert into public.deeb_audit_logs
    (id,org_id,branch_id,record_id,action,old_data,new_data,reason,
     actor_user_id,actor_label,device_id,created_at)
  values
    (v_id,v_org,v_branch,nullif(v_log->>'record_id',''),v_log->>'action',
     v_log->'old_data',v_log->'new_data',coalesce(v_log->>'reason',''),
     v_user,coalesce(nullif(v_log->>'actor',''),'مستخدم الجهاز'),v_device,
     coalesce(nullif(v_log->>'created_at','')::timestamptz,now()));

  return jsonb_build_object('ok',true,'duplicate',false,'audit_id',v_id);
end;
$$;

revoke all on function public.deeb_import_audit_log(jsonb) from public,anon;
grant execute on function public.deeb_import_audit_log(jsonb) to authenticated;
