const paths={
 user:'M20 21v-2a7 7 0 0 0-14 0v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',users:'M2 21v-2a6 6 0 0 1 12 0v2z M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M16 4a4 4 0 0 1 0 8 M17 15a5 5 0 0 1 5 5v1h-5',
 plusUser:'M2 21v-2a6 6 0 0 1 12 0v2z M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M18 8v8 M14 12h8',
 bell:'M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9z M10 20a2 2 0 0 0 4 0',mail:'M2 5h20v14H2z M2 6l10 8L22 6',
 list:'M8 5h14 M8 12h14 M8 19h14 M2 5h1 M2 12h1 M2 19h1',home:'M2 11l10-9 10 9 M5 10v11h5v-7h4v7h5V10',chart:'M4 20v-8h3v8z M11 20V3h3v17z M18 20V7h3v13z',book:'M12 6C8 3 4 4 2 5v15c3-1 6-2 10 0 4-2 7-1 10 0V5c-2-1-6-2-10 1z M12 6v14',
 file:'M5 2h10l5 6v14H5z M14 2v7h6 M8 13h8 M8 17h6',gear:'M9 3l1-2h4l1 2 3 2 2 .2 2 3-1 2v3l1 2-2 3-2 .3-3 2-1 2h-4l-1-2-3-2-2-.3-2-3 1-2v-3l-1-2 2-3 2-.2z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',check:'M3 12l6 6L21 5',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2',down:'M12 2v13 M6 10l6 6 6-6 M3 16v5h18v-5',refresh:'M20 8a8 8 0 0 0-14-3L3 9 M3 3v6h6 M4 16a8 8 0 0 0 14 3l3-4 M21 21v-6h-6',plus:'M12 4v16 M4 12h16',eye:'M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7h.1',back:'M10 5l5 5-5 5 M15 10H7a5 5 0 0 0 0 10',send:'M22 2L2 10l8 3 3 8z M10 13L22 2',x:'M5 5l14 14 M19 5L5 19',menu:'M2 5h20 M2 12h20 M2 19h20',swap:'M3 7h17l-4-4 M21 17H4l4 4',calendar:'M3 5h18v16H3z M7 2v6 M17 2v6 M3 11h18'
};
export const i=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+(paths[k]||paths.file)+'"/></svg>';
export const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export const btn=(act,label,cls='',data='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+data+'>'+label+'</button>';
export const attr=(name,value)=>'data-'+name+'="'+esc(value)+'"';
export const tbl=(head,rows)=>'<table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
export const stamp=t=>new Intl.DateTimeFormat('ar-JO-u-nu-latn',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Amman'}).format(new Date(t));
export const toggle=(id,label,on)=>'<label class="switch"><input id="'+id+'" type="checkbox" role="switch" '+(on?'checked':'')+'>'+label+'</label>';
export const badge=(type,text)=>'<span class="status '+type+'">'+text+'</span>';
