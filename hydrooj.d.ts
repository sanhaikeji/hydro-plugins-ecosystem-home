declare module 'hydrooj' {
    export interface Context {
        Route(name: string, path: string, HandlerClass: any, ...args: any[]): void;
        injectUI(position: string, routeName: string, config?: any): void;
    }
}
