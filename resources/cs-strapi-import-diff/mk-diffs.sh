#/bin/bash


DIR=20261204

echo dogs
python ./python-diff.py pre-20261204/dogs.csv $DIR/dogs.csv dogs-diff.html
python ./python-diff.py -a pre-20261204/dogs.csv $DIR/dogs.csv dogs-diff-all.html
echo users
python ./python-diff.py pre-20261204/users.csv $DIR/users.csv users-diff.html
python ./python-diff.py -a pre-20261204/users.csv $DIR/users.csv users-diff-all.html
echo breeder
python ./python-diff.py pre-20261204/breeder.csv $DIR/breeder.csv breeder-diff.html
python ./python-diff.py -a pre-20261204/breeder.csv $DIR/breeder.csv breeder-diff-all.html
