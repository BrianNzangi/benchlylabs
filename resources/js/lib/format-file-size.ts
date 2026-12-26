export function formatFileSize(bytes:number):string{if(bytes<1024)return `${bytes} B`;const units=['KB','MB','GB'];let value=bytes/1024;let unit=0;while(value>=1024&&unit<units.length-1){value/=1024;unit++}return `${value.toFixed(value>=10?1:2)} ${units[unit]}`}

export function formatNoteFileSize(bytes: number): string {
    return formatFileSize(bytes).replace(/\.0 MB$/, ' Mbs').replace(/ MB$/, ' Mbs');
}
