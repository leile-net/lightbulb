CREATE TABLE stats(
    currentstatus boolean NOT NULL,
    totaltoggled int NOT NULL,
    lasttoggled timestamptz,
    id bigint generated always as identity primary key

);

CREATE TABLE history(
    toggledto boolean,
    toggledatetime timestamptz,
    id bigint generated always as identity primary key

);

INSERT INTO stats (currentstatus, totaltoggled)
VALUES (false, 0);

CREATE FUNCTION lightbulbclick()
returns int
language sql
security definer
set search_path = public
as $$
    
   with updated as (
    update stats
    set currentstatus = not currentstatus,
        totaltoggled = totaltoggled + 1,
        lasttoggled = now()
    where id = 1
    returning currentstatus, totaltoggled, lasttoggled
  ), logged as (
    insert into history (toggledto, toggledatetime)
    select currentstatus, lasttoggled from updated
  )
  select totaltoggled from updated;

$$

