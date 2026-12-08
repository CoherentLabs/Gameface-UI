import styles from './HelloWorld.module.scss';

const HelloWorld = () => {
    return (
        <div class={styles.HelloWorld}>
            <div class={styles.title}>Hello World</div>
        </div>
    );
};

export default HelloWorld;
