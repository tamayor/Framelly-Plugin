// Remotion's bundler serves an imported picture file and hands back its URL.
declare module '*.svg' {
    const url: string;
    export default url;
}
